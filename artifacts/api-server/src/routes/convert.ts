import { Router, type IRouter } from "express";
import {
  ConvertTextToBinaryBody,
  ConvertTextToBinaryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/convert", (req, res) => {
  const parsed = ConvertTextToBinaryBody.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: "Please provide text with at most 5,000 characters." });
    return;
  }

  const { text } = parsed.data;
  if (Array.from(text).some((character) => character.charCodeAt(0) > 127)) {
    res.status(400).json({ error: "Only standard ASCII characters (0–127) are supported." });
    return;
  }

  const characters = Array.from(text).map((character, index) => {
    const ascii = character.charCodeAt(0);
    return {
      character,
      display: character === " " ? "space" : character === "\n" ? "\\n" : character === "\t" ? "\\t" : character,
      ascii,
      binary: ascii.toString(2).padStart(8, "0"),
      position: index + 1,
    };
  });

  const data = ConvertTextToBinaryResponse.parse({
    text,
    binary: characters.map((item) => item.binary).join(" "),
    characters,
    characterCount: characters.length,
    byteCount: characters.length,
  });

  res.json(data);
});

export default router;