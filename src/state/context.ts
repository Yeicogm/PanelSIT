import { createContext, useContext } from 'react';
import type { AppState } from './projectReducer';
import type { AssetEntry } from '../storage/assets';
import type { Rgb } from '../model/chroma';
import type { ImagePlacement } from '../model/composition';
import type {
  Align,
  CanvasSpec,
  FontWeight,
  ImageLayer,
  Layer,
  Project,
  TextLayer
} from '../model/project';

export interface WizardComposition {
  text: string;
  fontFamily: string;
  fontWeight: FontWeight;
  align: Align;
  imageFile: File | null;
  imagePlacement: ImagePlacement;
}

export interface ProjectActions {
  addText(): void;
  addImages(files: File[]): Promise<number>;
  updateLayer(id: string, patch: Partial<TextLayer> | Partial<ImageLayer>, coalesceKey?: string): void;
  deleteLayer(id: string): void;
  moveLayer(id: string, direction: 'up' | 'down'): void;
  setCanvasSize(width: number, height: number): void;
  setBackground(background: string): void;
  scaleLayersToCurrentSize(): void;
  undo(): void;
  redo(): void;
  select(id: string | null): void;
  resetProject(): void;
  loadProject(project: Project, assets: Record<string, AssetEntry>): void;
  composeFromWizard(input: WizardComposition): Promise<void>;
  removeBackgroundColor(
    layerId: string,
    key: Rgb,
    tolerance: number,
    feather: number
  ): Promise<void>;
}

export interface ProjectContextValue {
  state: AppState;
  project: Project;
  selectedLayer: Layer | null;
  assets: Record<string, AssetEntry>;
  previousCanvas: CanvasSpec | null;
  actions: ProjectActions;
}

export const ProjectContext = createContext<ProjectContextValue | null>(null);

export function useProject(): ProjectContextValue {
  const value = useContext(ProjectContext);
  if (!value) {
    throw new Error('useProject debe usarse dentro de ProjectProvider');
  }
  return value;
}
