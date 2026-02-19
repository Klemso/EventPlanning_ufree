import _ from 'lodash';
import { v4 as uuidv4, validate as validateUUID } from 'uuid';


/**
 * Retire les champs vide pour éviter les erreurs de validation.
 * @param obj - L'objet à formater.
 * @returns Un nouvel objet nettoyé.
 */
export function toDb<T extends object>(obj: T): Partial<T> {
  return _.omitBy(obj, (value) => value === undefined);
}


/**
 * Génère un UUID v4 au format string.
 */
export function generateUUID(): string {
  return uuidv4();
}


/**
 * Vérifie si une chaîne est un UUID valide.
 * @param value - La chaîne à vérifier.
 * @returns true si la chaîne est un UUID valide, false sinon.
 */
export function isUUID(value: string): boolean {
  return validateUUID(value);
}