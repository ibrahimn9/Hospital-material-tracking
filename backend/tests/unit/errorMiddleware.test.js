const ApiError = require("../../utils/ApiError");
const { normalize } = require("../../middlewares/errorMiddleware");

describe("error normalisation", () => {
  it("keeps the status and message of the API's own errors", () => {
    expect(normalize(new ApiError("Salle non trouvée", 404))).toEqual({
      statusCode: 404,
      message: "Salle non trouvée",
    });
  });

  it("maps database errors to client errors", () => {
    expect(normalize({ name: "SequelizeUniqueConstraintError" }).statusCode).toBe(409);
    expect(
      normalize({ name: "SequelizeForeignKeyConstraintError", sql: "DELETE FROM `salles`" }).statusCode,
    ).toBe(409);
    expect(
      normalize({ name: "SequelizeForeignKeyConstraintError", sql: "INSERT INTO `materials`" }).statusCode,
    ).toBe(400);
    expect(normalize({ name: "SequelizeValidationError", errors: [{ message: "nom requis" }] })).toEqual({
      statusCode: 400,
      message: "nom requis",
    });
  });

  it("hides the details of unexpected errors", () => {
    expect(normalize(new Error("ECONNRESET at 10.0.0.3"))).toEqual({
      statusCode: 500,
      message: "Erreur interne du serveur.",
    });
  });
});
