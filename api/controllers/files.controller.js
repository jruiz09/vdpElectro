/* */
const multer = require("multer");
const upload = require("../config/Upload");
const fs = require("fs");
const path = require("path");

exports.saveImage = (req, res) => {
  const base64Data = req.body.image;
  const imageName = req.body.name;
  const extension = base64Data.substring(
    "data:image/".length,
    base64Data.indexOf(";base64")
  );
  const uploadPath = path.join(
    __dirname,
    "..",
    "public/Imagenes",
    `${imageName}.${extension}` 
  ); 
  
  //const data = base64Data.replace(/^data:image\/png;base64,/, "");
  const data = base64Data.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

  fs.writeFile(uploadPath, data, "base64", function (err) {
    if (err) {
      console.error(err);
      res.status(500).json({ error: "Error al guardar la imagen." });
    } else {
      res.status(200).json({

        "fieldname": "images",
        "originalname": `${imageName}.${extension}`,
        "encoding": "7bit",
        "mimetype": "image/png",
        "destination": "./public/Imagenes",
        "filename": `${imageName}.${extension}`,
        "path": `public\\Imagenes\\${imageName}.${extension}`,
        "size": 135682
      });
    }
  });
}; 

exports.uploadImages = (req, res) => {
  upload.array("images", 10)(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      // Ocurrió un error de Multer durante la subida
      console.log(err);
      return res.status(400).json({ error: "Error al subir las imágenes" });
    } else if (err) {
      // Ocurrió un error desconocido durante la subida
      console.log(err);
      return res.status(500).json({ error: "Error interno del servidor" });
    }

    // Las imágenes se subieron correctamente
    res.send({ message: "Imágenes subidas exitosamente", files: req.files });
  });
};
