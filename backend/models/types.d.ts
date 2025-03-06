import { Model, ModelStatic } from "sequelize";

/**
 * A model class whose instances carry the given attributes, for the JSDoc
 * types of the models: `@type {import("./types").ModelOf<Attributes>}`.
 */
export type ModelOf<Attributes extends object> = ModelStatic<
  Model<Attributes, Partial<Attributes>> & Attributes
>;
