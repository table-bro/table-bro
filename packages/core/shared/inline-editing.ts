/** The place of a new row. */
export interface BroRowPlace {
  /** The local mode: its index among the rows of the application, the first one by default. */
  index?: number;
  /** The server mode: its number among all the rows of the server, from 1; null for a row that the filters leave out. */
  position?: number | null;
  /** The server mode: the number of all the rows with it. */
  total?: number;
}
