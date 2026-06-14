export interface Project {
  id: string;
  name: string;
  width: number;
  height: number;
  fps: number;
  duration: number;
  thumbnailPath?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectRequest {
  name: string;
  width?: number;
  height?: number;
  fps?: number;
}

export interface Recording {
  id: string;
  projectId: string;
  filePath: string;
  audioPath?: string;
  cursorDataPath: string;
  keyboardDataPath?: string;
  width: number;
  height: number;
  fps: number;
  duration: number;
  sourceType: 'screen' | 'window' | 'region';
  sourceId?: string;
  createdAt: string;
}
