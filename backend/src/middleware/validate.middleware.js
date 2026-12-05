import AppError from "../utils/AppError.js";

const validate = (schema) => {

    return (req, res, next) => {

        const result = schema.safeParse({
            body: req.body,
            params: req.params,
            query: req.query
        });

        if (!result.success) {

            const errors = result.error.issues.map(issue => ({
                field: issue.path.join("."),
                message: issue.message
            }));

            return next(
               Object.assign(
    new AppError(
        "Request validation failed",
        400,
        "VALIDATION_ERROR"
    ),
    { details: errors }
)
            );
        }

        req.validated = result.data;

        next();
    };
};

export default validate;