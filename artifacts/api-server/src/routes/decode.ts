import { Router, type IRouter } from "express";
import {
  DecodeBinaryToTextBody,
  DecodeBinaryToTextResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/decode", (req, res) => {
  const parsed = DecodeBinaryToTextBody.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: "Please provide a binary string with at most 40,000 characters." });
    return;
  }

  const normalized = parsed.data.binary.trim();
  if (!normalized) {
    res.status(400).json({ error: "Enter one or more 8-bit binary groups to decode." });
    return;
  }

  const groups = normalized.split(/\s+/);
  if (groups.some((group) => !/^[01]{8}$/.test(group))) {
    res.status(400).json({ error: "Use space-separated 8-bit groups, such as 01001000 01101001." });
    return;
  }

  const characters = groups.map((binary, index) => {
    const ascii = Number.parseInt(binary, 2);
    return {
      character: String.fromCharCode(ascii),
      display: ascii === 32 ? "space" : ascii === 10 ? "\\n" : ascii === 9 ? "\\t" : String.fromCharCode(ascii),
      ascii,
      binary,
      position: index + 1,
    };
  });

  if (characters.some(({ ascii }) => ascii > 127)) {
    res.status(400).json({ error: "Only standard ASCII bytes from 00000000 through 01111111 are supported." });
    return;
  }

  const data = DecodeBinaryToTextResponse.parse({
    text: characters.map((item) => item.character).join(""),
    binary: groups.join(" "),
    characters,
    characterCount: characters.length,
    byteCount: characters.length,
  });

  res.json(data);
});

export default router;