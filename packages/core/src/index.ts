import Designer from './views/designer/index.vue'
import { useDataSourceStore, type DataField } from './stores/dataSource'
import { useCanvasStore } from './stores/canvas'
import { useTemplatesStore, type TemplateMetadata } from './stores/templates'
import { ElementType } from './types'
import SvgIcon from './components/common/SvgIcon.vue'
import type { DesignerConfig } from './types/config'
import 'virtual:uno.css'
import './styles/main.scss'

export { 
  Designer, 
  useDataSourceStore, 
  useCanvasStore,
  useTemplatesStore,
  type DataField, 
  type DesignerConfig,
  type TemplateMetadata,
  ElementType,
  SvgIcon
}
