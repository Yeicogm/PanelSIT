export const ESCUDO_URL = import.meta.env.BASE_URL + 'img/escudo-marbella.png';
export const ESCUDO_NAME = 'escudo-marbella.png';

export async function loadEscudoFile(): Promise<File> {
  const response = await fetch(ESCUDO_URL);
  if (!response.ok) {
    throw new Error('No se pudo cargar el escudo de Marbella');
  }
  const blob = await response.blob();
  return new File([blob], ESCUDO_NAME, { type: blob.type || 'image/png' });
}
