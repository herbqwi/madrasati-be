export interface SignInBody {
  citizenshipId: string;
  password: string;
  rememberMe?: boolean | undefined;
}

export interface SignUpBody {
  citizenshipId: string;
  password: string;
  role: string;
}