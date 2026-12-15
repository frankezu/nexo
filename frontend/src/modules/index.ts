// Registro de módulos. Para agregar uno: crear modules/<nombre>/index.ts y sumarlo aquí.
import { inicio } from "./inicio";
import { pymes } from "./pymes";
import { vacantes } from "./vacantes";
import { matching } from "./matching";
import { jovenes } from "./jovenes";
import { desafios } from "./desafios";
import { pasaporte } from "./pasaporte";
import type { Modulo } from "./types";

export const modulos: Modulo[] = [inicio, pymes, vacantes, matching, jovenes, desafios, pasaporte];
