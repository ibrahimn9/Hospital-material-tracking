const express = require("express");
const router = express.Router();
const demandeController = require("../controllers/demandeController");
const { protect, restrictTo } = require("../middlewares/authMiddleware");

router.use(protect);

// Get all demandes
router.get("/", demandeController.getAllDemandes);

router.post("/", demandeController.createDemande);

router.get("/:id", demandeController.getDemandeById);

router.put("/:id", restrictTo("admin", "technicien"), demandeController.updateDemande);

router.delete("/:id", demandeController.deleteDemande);

module.exports = router;
