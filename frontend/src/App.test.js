import React from "react";
import { render, screen } from "@testing-library/react";
import { SnackbarProvider } from "notistack";
import App from "./App";

test("a signed-out visitor can open the login form", () => {
  window.history.replaceState({}, "", "/auth/login");
  render(<SnackbarProvider><App /></SnackbarProvider>);
  expect(screen.getByRole("button", { name: /zaloguj/i })).toBeInTheDocument();
});
