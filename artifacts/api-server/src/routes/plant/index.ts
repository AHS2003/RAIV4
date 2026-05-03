import { Router } from "express";
import { ai } from "@workspace/integrations-gemini-ai";
import { IdentifyPlantBody } from "@workspace/api-zod";

const router = Router();

router.post("/plant/identify", async (req, res) => {
  const parsed = IdentifyPlantBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "imageBase64 is required" });
    return;
  }

  const { imageBase64, mimeType = "image/jpeg" } = parsed.data;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
            {
              text: `أنت خبير نباتات. حلل الصورة وأجب بالعربية فقط بـ JSON خالص بدون أي نص خارجه:
{"name":"اسم النبتة","scientificName":"الاسم العلمي","wateringFrequency":"مثال: كل 3 أيام","sunlight":"مثال: ضوء غير مباشر","care":"نصيحة قصيرة عن الرعاية","tags":["وسم1","وسم2","وسم3"],"isPlant":true}
إذا لم تكن الصورة تحتوي على نبتة: {"name":"لم يتم التعرف على نبتة","scientificName":"","wateringFrequency":"-","sunlight":"-","care":"يرجى التقاط صورة واضحة لنبتة","tags":[],"isPlant":false}`,
            },
          ],
        },
      ],
      config: { maxOutputTokens: 8192, responseMimeType: "application/json" },
    });

    const text = response.text ?? "";
    const cleaned = text.replace(/```json|```/g, "").trim();
    const plant = JSON.parse(cleaned);

    res.json(plant);
  } catch (err) {
    req.log.error({ err }, "Plant identification failed");
    res.status(500).json({ error: "فشل التعرف على النبتة" });
  }
});

export default router;
