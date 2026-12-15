// Registro de módulos. Para agregar uno: crear modules/<nombre>/index.ts y sumarlo aquí.
import { inicio } from "./inicio";
import { pymes } from "./pymes";
import { demanda } from "./demanda";
import { vacantes, ofertas } from "./vacantes";
import { matching } from "./matching";
import { inicioJoven, jovenes } from "./jovenes";
import { jornadas } from "./jornadas";
import { desafios } from "./desafios";
import { pasaporte } from "./pasaporte";
import { medallas } from "./medallas";
import { condiciones } from "./condiciones";
import { postulantes } from "./postulantes";
import type { Modulo } from "./types";

export const modulos: Modulo[] = [inicio, pymes, demanda, vacantes, matching, inicioJoven, jovenes, ofertas, condiciones, desafios, pasaporte, jornadas, medallas, postulantes];
