/** Datos personales de una cuenta (RF-08). Los mismos campos para tienda y administrador. */
export interface PersonalData {
  readonly firstName: string;
  readonly middleName: string;
  readonly lastName: string;
  readonly secondLastName: string;
  readonly email: string;
  readonly phone: string;
}
