/** Path to a file in public/, wherever the site is hosted. */
export const asset = (file: string) => import.meta.env.BASE_URL + file;
