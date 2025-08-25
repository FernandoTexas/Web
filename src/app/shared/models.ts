export enum TaskStatus {
  Pending = 0,
  InProgress = 1,
  Completed = 2
}
export interface TaskCreate {
  title: string;
  description: string;
  status: number;
  dueDate: string;  
}

export interface TaskItem extends TaskCreate {
  id: string;
}

export interface TaskEditItem {
  title: string;
  description: string;
  status: number;
  dueDate: string;
  }
