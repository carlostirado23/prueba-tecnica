// Error con código HTTP asociado. El manejador global lo traduce a la respuesta.
export class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}
