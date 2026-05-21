import multer from "multer";

const storage = multer.memoryStorage();
const upload = multer({ storage, limit: { fields: 6 } });

export default upload;