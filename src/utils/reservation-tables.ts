import type { TablePlan } from './reservations';

type Area = TablePlan['layout']['areas'][number];
type Table = TablePlan['tables'][number];
type TableSelection = { tableId: string; places: number };
export type TableConflict = { tableId: string; remainingPlaces: number };

const selectionLimit = 999;
const svgNamespace = 'http://www.w3.org/2000/svg';

export function seatCount(count: number) {
  return `${count} ${count === 1 ? 'místo' : count >= 2 && count <= 4 ? 'místa' : 'míst'}`;
}

export function tableLabel(label: string) {
  return label.toLocaleLowerCase('cs-CZ').startsWith('stůl ') ? label : `Stůl ${label}`;
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

function icon(name: string) {
  const node = element('i', `ph ph-${name}`);
  node.setAttribute('aria-hidden', 'true');
  return node;
}

function button(className: string, label?: string) {
  const control = element('button', className);
  control.type = 'button';
  if (label) control.setAttribute('aria-label', label);
  return control;
}

function contains(area: Area, point: { row: number; column: number }) {
  return point.row >= area.row && point.row < area.row + area.rows &&
    point.column >= area.column && point.column < area.column + area.columns;
}

function drawFloor(areas: Area[], height: number, width: number) {
  const floor = document.createElementNS(svgNamespace, 'svg');
  floor.classList.add('hall-floor');
  floor.setAttribute('viewBox', `0 0 ${width} ${height}`);
  floor.setAttribute('preserveAspectRatio', 'none');
  floor.setAttribute('aria-hidden', 'true');

  const cells = new Set<number>();
  for (const area of areas) {
    const rect = document.createElementNS(svgNamespace, 'rect');
    rect.setAttribute('x', String(area.column - 1));
    rect.setAttribute('y', String(area.row - 1));
    rect.setAttribute('width', String(area.columns));
    rect.setAttribute('height', String(area.rows));
    floor.append(rect);
    for (let row = area.row; row < area.row + area.rows; row++) {
      for (let col = area.column; col < area.column + area.columns; col++) cells.add((row - 1) * width + col - 1);
    }
  }

  // Draw only the perimeter of the union. Adjacent rooms share an opening on the public plan.
  const segments: string[] = [];
  for (const cell of cells) {
    const x = cell % width;
    const y = Math.floor(cell / width);
    if (!cells.has(cell - width)) segments.push(`M${x} ${y}h1`);
    if (!cells.has(cell + width)) segments.push(`M${x} ${y + 1}h1`);
    if (!x || !cells.has(cell - 1)) segments.push(`M${x} ${y}v1`);
    if (x === width - 1 || !cells.has(cell + 1)) segments.push(`M${x + 1} ${y}v1`);
  }
  const wall = document.createElementNS(svgNamespace, 'path');
  wall.setAttribute('d', segments.join(' '));
  wall.setAttribute('vector-effect', 'non-scaling-stroke');
  floor.append(wall);
  return floor;
}

function layoutPlan(grid: HTMLElement, eventId: string, layout: TablePlan['layout'], tables: Table[]) {
  const top = layout.areas.length ? Math.min(...layout.areas.map(area => area.row)) : 1;
  const left = layout.areas.length ? Math.min(...layout.areas.map(area => area.column)) : 1;
  const areas = layout.areas.map(area => ({ ...area, row: area.row - top + 1, column: area.column - left + 1 }));
  const width = Math.max(1, ...areas.map(area => area.column + area.columns - 1));
  const height = Math.max(1, ...areas.map(area => area.row + area.rows - 1));
  const stage = layout.labels.find(label => label.text.toLocaleLowerCase('cs-CZ') === 'jeviště');
  const mainHall = stage && layout.areas.find(area => contains(area, stage));
  const annex = eventId === 'sokolsky-ples-2027' && layout.areas.length === 2 && mainHall
    ? layout.areas.find(area => area !== mainHall) : undefined;
  const dense = tables.some((table, index) => tables.slice(index + 1).some(other =>
    Math.abs(other.row - table.row) <= 1 && Math.abs(other.column - table.column) <= 1));
  const cellSize = dense ? 32 : 12;
  grid.style.setProperty('--columns', String(width));
  grid.style.setProperty('--rows', String(height));
  grid.style.setProperty('--plan-aspect', String(width / (height * .71)));
  grid.style.setProperty('--plan-min-width', `${width * cellSize}px`);
  grid.style.setProperty('--plan-min-height', `${height * (dense ? 32 : 12)}px`);
  grid.style.setProperty('--pin-span', dense ? '90cqw' : '175cqw');
  grid.replaceChildren(drawFloor(areas, height, width));

  function place(node: HTMLElement, row: number, column: number, span = 1) {
    node.style.gridArea = `${row - top + 1} / ${column - left + 1} / span 1 / span ${span}`;
    grid.append(node);
  }
  for (const label of layout.labels) {
    const area = label === stage && mainHall && mainHall.columns >= 4 ? mainHall : undefined;
    const marker = element('span', area ? 'hall-label hall-stage' : 'hall-label', label.text);
    if (area) place(marker, label.row, area.column + 1, area.columns - 2);
    else place(marker, label.row, label.column);
  }
  const roomName = (area: Area, name: string, ratio: number) => {
    place(element('span', 'hall-label hall-room', name), area.row + Math.floor(area.rows * ratio),
      area.column, area.columns);
  };
  if (annex && mainHall) {
    if (!layout.labels.some(label => label.text === 'Přísálí')) roomName(annex, 'Přísálí', .14);
    if (!layout.labels.some(label => label.text === 'Hlavní sál')) roomName(mainHall, 'Hlavní sál', .42);
  }
  return {
    place,
    room(table: Table) {
      if (!annex || !mainHall) return '';
      return contains(mainHall, table) ? 'Hlavní sál' : contains(annex, table) ? 'Přísálí' : '';
    },
  };
}

type Entry = { input: HTMLInputElement; label: string };
export function createTablePicker(root: HTMLElement, onChange: () => void) {
  const grid = root.querySelector<HTMLElement>('#table-plan')!;
  const map = root.querySelector<HTMLElement>('#table-map')!;
  const list = root.querySelector<HTMLUListElement>('#table-list')!;
  const inputs = root.querySelector<HTMLElement>('#table-inputs')!;
  const empty = root.querySelector<HTMLElement>('#empty-selection')!;
  const toggle = root.querySelector<HTMLButtonElement>('#table-view')!;
  const entries = new Map<string, Entry>();

  function selections() {
    return Array.from(entries, ([tableId, { input }]) => ({ tableId, places: input.valueAsNumber || 0 }))
      .filter(item => item.places > 0);
  }

  toggle.addEventListener('click', () => {
    list.hidden = !list.hidden;
    map.hidden = !list.hidden;
    toggle.querySelector('span')!.textContent = list.hidden ? 'Seznam stolů' : 'Zobrazit plánek';
    toggle.querySelector('i')!.className = list.hidden ? 'ph ph-list-bullets' : 'ph ph-map-trifold';
  });

  function render(eventId: string, plan: TablePlan, previous: TableSelection[], conflicts: TableConflict[]) {
    entries.clear();
    list.replaceChildren();
    inputs.replaceChildren();
    const layout = layoutPlan(grid, eventId, plan.layout, plan.tables);
    const requested = new Map(previous.map(item => [item.tableId, item.places]));
    const limits = new Map(conflicts.map(item => [item.tableId, item.remainingPlaces]));

    for (const table of plan.tables) {
      const remaining = limits.get(table.id) ?? table.remainingPlaces;
      const name = tableLabel(table.label);
      const room = layout.room(table);
      const availability = remaining ? `Volná místa: ${remaining} z ${table.capacity}` : 'Obsazeno';
      const accessibleName = [name, room, availability].filter(Boolean).join(', ');
      const pin = button('hall-table', accessibleName);
      pin.dataset.occupancy = remaining === 0 ? 'full' : remaining < table.capacity ? 'partial' : 'empty';
      const capacity = element('span', 'pin-capacity', `${remaining}/${table.capacity}`);
      capacity.setAttribute('aria-hidden', 'true');
      pin.append(element('span', 'pin-number', table.label), capacity, icon(remaining ? 'check' : 'lock-simple'));
      pin.title = accessibleName;
      layout.place(pin, table.row, table.column);

      const listItem = element('li', 'table-list-item');
      const listButton = button('list-table', accessibleName);
      const listTitle = element('span', 'list-table-name', name);
      if (room) listTitle.append(element('small', 'table-room', room));
      listButton.append(listTitle, element('span', 'list-table-availability', availability), icon('check'));
      listItem.append(listButton);
      list.append(listItem);

      const input = element('input', 'seat-input');
      input.type = 'number';
      input.inputMode = 'numeric';
      input.min = '0';
      input.max = String(Math.min(selectionLimit, remaining));
      input.step = '1';
      input.value = String(requested.get(table.id) ?? 0);
      input.setAttribute('aria-label', `${name}, počet míst`);
      entries.set(table.id, { input, label: name });

      const row = element('div', 'table-choice');
      const header = element('div', 'table-choice-header');
      header.append(element('h3', 'table-choice-title', name));
      const remove = button('table-remove', `Odebrat výběr u stolu ${table.label}`);
      remove.append(icon('x'));
      header.append(remove);
      row.append(header);
      if (room) row.append(element('p', 'table-room', room));
      row.append(element('p', 'table-availability', availability));

      const stepper = element('div', 'seat-stepper');
      const minus = button('seat-step', `${name}, ubrat místo`);
      const plus = button('seat-step', `${name}, přidat místo`);
      minus.append(icon('minus'));
      plus.append(icon('plus'));
      stepper.append(minus, input, plus);
      row.append(stepper);
      const warning = element('p', 'table-conflict', remaining
        ? `Volných míst u tohoto stolu: ${remaining}. Upravte počet.`
        : 'Stůl je obsazený. Odeberte ho z rezervace.');
      warning.id = `table-warning-${table.id}`;
      row.append(warning);
      inputs.append(row);

      function sync(hideEmpty = true) {
        const places = input.valueAsNumber || 0;
        const picked = places > 0;
        if (hideEmpty) row.hidden = !picked;
        empty.hidden = Array.from(inputs.children).some(node => !(node as HTMLElement).hidden);
        const invalid = !input.validity.valid;
        warning.hidden = !invalid;
        if (invalid) {
          input.setAttribute('aria-invalid', 'true');
          input.setAttribute('aria-describedby', warning.id);
        } else {
          input.removeAttribute('aria-invalid');
          input.removeAttribute('aria-describedby');
        }
        minus.disabled = !picked;
        plus.disabled = invalid || places >= Number(input.max);
        for (const control of [pin, listButton]) {
          control.setAttribute('aria-pressed', String(picked));
          control.setAttribute('aria-disabled', String(remaining === 0 && !picked));
        }
      }

      function setPlaces(places: number) {
        input.value = String(places);
        sync();
        if (!places) (list.hidden ? pin : listButton).focus();
        onChange();
      }

      function pick() {
        if (input.valueAsNumber > 0) input.focus();
        else if (remaining > 0) setPlaces(1);
      }

      pin.addEventListener('click', pick);
      listButton.addEventListener('click', pick);
      remove.addEventListener('click', () => setPlaces(0));
      minus.addEventListener('click', () => setPlaces(Math.min(remaining, Math.max(0, Math.ceil(input.valueAsNumber) - 1))));
      plus.addEventListener('click', () => setPlaces((input.valueAsNumber || 0) + 1));
      input.addEventListener('input', () => { sync(false); onChange(); });
      input.addEventListener('change', () => {
        if (input.validity.valid && !(input.valueAsNumber > 0)) setPlaces(0);
      });
      sync();
    }
  }

  return {
    render,
    selections,
    label: (id: string) => entries.get(id)?.label ?? '',
    valid: () => Array.from(entries.values()).every(({ input }) => input.validity.valid),
    clear: () => { entries.clear(); },
  };
}
