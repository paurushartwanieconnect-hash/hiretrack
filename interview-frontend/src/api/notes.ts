import api from './client';

export interface Note {
  id: number;
  candidateId: number;
  author: string;
  content: string;
  type: string;
  createdAt: string;
}

export const getNotesByCandidateId = (id: number) =>
  api.get<Note[]>(`/notes/candidate/${id}`);

export const createNote = (data: { candidateId: number; content: string; type: string; author: string }) =>
  api.post<Note>('/notes', data);

export const deleteNote = (id: number) =>
  api.delete(`/notes/${id}`);
