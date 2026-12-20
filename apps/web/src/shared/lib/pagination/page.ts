/**
 * @prop total - records in the whole filtered list
 */
export type Page<T> = { items: T[]; total: number };

/**
 * @prop page - page number, from 1
 * @prop pageSize - records per page
 */
export type PageQuery = { page: number; pageSize: number };

/**
 * A page of a filtered list
 * @prop query - filters, in the API-specific format
 */
export type PageRequest<Q> = PageQuery & { query?: Q };
