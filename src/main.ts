import '@visuallyjs/browser-ui/css/visuallyjs.css';
import './bpmn.css';
import './layout.css';
import { createDiagram, attachDiagramPalette, ControlsComponent, SvgExportComponent, MiniviewPlugin, VanillaInspector, isEdge, isGroup } from '@visuallyjs/browser-ui';
import { TASK, GATEWAY, POOL, LANE, EVENT_TYPES, TASK_TYPES, GATEWAY_TYPES, MARKER_TYPES, INTERMEDIATE_EVENT, START_EVENT, START_EVENT_TYPES, END_EVENT_TYPES, INTERMEDIATE_EVENT_TYPES } from '@visuallyjs/bpmn';
import { diagramOptions, beforeConnect, onVertexAdded } from './options';
const root = document.querySelector<HTMLElement>('#app')!;
root.className = 'diagram-app';
root.innerHTML = '<aside id="palette"></aside><section class="workspace"><div id="canvas"></div><div id="controls"></div><div id="exports"></div></section><aside class="right"><div id="inspector"></div><div id="miniview"></div></aside>';
const diagram = createDiagram(document.querySelector<HTMLElement>('#canvas')!, diagramOptions as any, { beforeConnect });
attachDiagramPalette(diagram, document.querySelector<HTMLElement>('#palette')!, { showLabels: true, onVertexAdded: vertex => onVertexAdded({ vertex, doModelUpdate: fn => fn(diagram.$ui, diagram.model) }) } as any);
new ControlsComponent(document.querySelector<HTMLElement>('#controls')!, diagram.$ui);
new SvgExportComponent(document.querySelector<HTMLElement>('#exports')!, diagram.$ui, { imageOptions: { dimensions: [{ width: 3000 }, { width: 1200 }, { width: 800 }] } } as any);
diagram.$ui.addPlugin({ type: MiniviewPlugin.type, options: { container: document.querySelector('#miniview') } });
const color = (key, label) => '<label>' + label + '<vjs-color vjs-att="' + key + '"/></label>';
const label = (key, title) => '<label>' + title + '<input type="text" vjs-att="' + key + '"/></label>';
const choices = (key, values, checkbox = false) => values.map(value => '<label class="choice"><vjs-bpmn-icon icon-id="' + value + '" width="20" height="20"/><input type="' + (checkbox ? 'checkbox' : 'radio') + '" vjs-att="' + key + '" name="' + key + '" value="' + value + '"/>' + value.split('-').map(v => v[0].toUpperCase() + v.slice(1)).join(' ') + '</label>').join('');
const inspector = new VanillaInspector({ ui: diagram.$ui, container: document.querySelector<HTMLElement>('#inspector')!, cacheTemplates: false, templateResolver: obj => {
        if (isEdge(obj))
            return label('label', 'Label') + '<label>Line style<vjs-edge-type vjs-att="type"/></label>';
        if (isGroup(obj) && (obj.type === POOL || obj.type === LANE))
            return label('title', 'Title') + '<h4>Header</h4>' + color('headerFill', 'Fill') + color('headerColor', 'Text color') + '<h4>Body</h4>' + color('fill', 'Fill') + color('outline', 'Outline');
        if (obj.type === TASK)
            return label('label', 'Label') + color('fill', 'Fill') + color('outline', 'Outline') + color('color', 'Text') + '<h4>Task Type</h4>' + choices('taskType', TASK_TYPES) + '<h4>Markers</h4>' + choices('markers', MARKER_TYPES, true);
        if (obj.type === GATEWAY)
            return label('label', 'Label') + color('fill', 'Fill') + '<h4>Type</h4>' + choices('gatewayType', GATEWAY_TYPES);
        if (EVENT_TYPES.includes(obj.type))
            return color('fill', 'Fill') + color('outline', 'Outline') + '<h4>Type</h4>' + choices('eventType', obj.type === INTERMEDIATE_EVENT ? INTERMEDIATE_EVENT_TYPES : obj.type === START_EVENT ? START_EVENT_TYPES : END_EVENT_TYPES);
        return '';
    } });
inspector.reset(false);
diagram.load({ url: '/dataset.json' });
