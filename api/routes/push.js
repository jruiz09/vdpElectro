import express from "express";
import webpush from "web-push";
import db from "../database/db.js";
import { QueryTypes } from "sequelize";

const router = express.Router();

// 🔔 Guardar suscripción
router.post("/suscribir", async (req, res) => {
  const { cobradorId, subscription } = req.body;

  try {
    await db.query(
      `INSERT INTO PushSubscriptions (CobradorId, Subscription)
       VALUES (:cobradorId, :subscription)`,
      {
        replacements: {
          cobradorId,
          subscription: JSON.stringify(subscription),
        },
        type: QueryTypes.INSERT,
      }
    );

    res.sendStatus(200);
  } catch (error) {
    console.error("Error guardando suscripción", error);
    res.status(500).send("Error guardando suscripción");
  }
});

// 🔔 Enviar push de prueba
router.post("/test", async (req, res) => {
  const { cobradorId } = req.body;

  try {
    const result = await db.query(
      `SELECT Subscription
       FROM PushSubscriptions
       WHERE CobradorId = :cobradorId
       ORDER BY Id DESC
       LIMIT 1`,
      {
        replacements: { cobradorId },
        type: QueryTypes.SELECT,
      }
    );

    if (result.length === 0) {
      return res.status(404).send("No subscription found");
    }

    const subscription = JSON.parse(result[0].Subscription);

    await webpush.sendNotification(
      subscription,
      JSON.stringify({
        title: "Notificación de prueba 🔔",
        body: "Push funcionando correctamente",
      })
    );

    res.send("Push enviado correctamente");
  } catch (error) {
    console.error("Error enviando push", error);
    res.status(500).send("Error enviando push");
  }
});

export default router;
