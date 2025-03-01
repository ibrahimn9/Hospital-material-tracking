const express = require("express");
const router = express.Router();
const demandeController = require("../controllers/demandeController");
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const {
  createDemandeValidator,
  updateDemandeValidator,
  demandeIdValidator,
  takeDemandeValidator,
  rejectDemandeValidator,
  closeDemandeValidator,
} = require("../validators/demandeValidators");

router.use(protect);

// Get all demandes
router.get("/", demandeController.getAllDemandes);

router.post("/", createDemandeValidator, demandeController.createDemande);

router.get("/:id", demandeIdValidator, demandeController.getDemandeById);

router.put(
  "/:id",
  restrictTo("admin", "technicien"),
  updateDemandeValidator,
  demandeController.updateDemande,
);

router.delete("/:id", demandeIdValidator, demandeController.deleteDemande);

// The steps of the workflow, each allowed from given statuses only.
router.post(
  "/:id/take",
  restrictTo("admin", "technicien"),
  takeDemandeValidator,
  demandeController.takeDemande,
);
router.post(
  "/:id/reject",
  restrictTo("admin", "technicien"),
  rejectDemandeValidator,
  demandeController.rejectDemande,
);
router.post(
  "/:id/close",
  restrictTo("admin", "technicien"),
  closeDemandeValidator,
  demandeController.closeDemande,
);

module.exports = router;
