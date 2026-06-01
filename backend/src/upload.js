import express from "express";
import multer from "multer";
import cloudinary from "./cloudinary.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
});

router.post(
  "/upload",
  upload.single("file"),
  async (req, res) => {
    try {
      const result =
        await new Promise(
          (resolve, reject) => {
            cloudinary.uploader
              .upload_stream(
                {
                  resource_type:
                    "auto",
                  folder:
                    "wavetalk",
                },
                (
                  error,
                  result
                ) => {
                  if (error)
                    reject(
                      error
                    );
                  else
                    resolve(
                      result
                    );
                }
              )
              .end(
                req.file.buffer
              );
          }
        );

      res.json({
        url: result.secure_url,
        type:
          result.resource_type,
          mimeType: req.file.mimetype,

        name:
          req.file
            .originalname,
      });
    } catch (err) {
      res.status(500).json({
        error:
          err.message,
      });
    }
  }
);

export default router;