export interface IInitialState {
  loading: boolean;
  error: string | null;
  faculties: IFaculty[];
  programs: IPrograms[];
}

export interface IFaculty {
  label: string;
  value: string;
  id?: number;
}
export interface IPrograms {
  label: string;
  value: string;
  id?: number;
}
