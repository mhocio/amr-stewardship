export default function authError(error) {
  const response = error.response;
  if (!response) {
    return "Nie udało się połączyć z serwerem. Spróbuj ponownie.";
  }
  const { data, status } = response;
  const message = typeof data === "string" ? data : data && data.message;
  if (status >= 400 && status < 500 && typeof message === "string" && message.trim() && !message.trim().startsWith("<")) {
    return message;
  }
  return "Wystąpił błąd serwera. Spróbuj ponownie.";
}
