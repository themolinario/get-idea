export interface Status {
  name: string;
  color: string;
}

export interface Project {
  id: string;
  name: string;
  statuses: Status[];
  createdAt: number;
}

export interface Idea {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: string;
  createdAt: number;
}
