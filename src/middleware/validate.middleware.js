import { ZodError } from "zod/v3";

export const validate = (schema) => (req, res, next) => {
  // const result = schema.safeParse(req.body);
  // console.log(result);
  // if (!result.success) {
  //   return res.status(400).json({
  //     message: result.error.errors[0].message,
  //   });
  // }
  // next();
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    console.log("Validation error:", error.message);
    if (error instanceof ZodError) {
      return res.status(400).json({
        message: error.errors[0].message,
      });
    }

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
