import React from "react";
import { render, fireEvent, act } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import axios from "axios";
import { useSnackbar } from "notistack";
import { LoadingProvider } from "../loading/loading-context";
import LoginPage from "./LoginPage";
import RegisterPage from "./RegisterPage";
import authError from "./authError";

jest.mock("axios");
jest.mock("notistack", () => ({ useSnackbar: jest.fn() }));

function Location() {
  return <output>{useLocation().pathname}</output>;
}

async function submit(Page) {
  const notify = jest.fn();
  useSnackbar.mockReturnValue({ enqueueSnackbar: notify });
  const view = render(
    <MemoryRouter initialEntries={["/auth/register"]}>
      <LoadingProvider><Page /><Location /></LoadingProvider>
    </MemoryRouter>
  );
  for (const input of view.container.querySelectorAll("input")) {
    fireEvent.change(input, { target: { value: input.name === "email" ? "test@example.com" : "test-user-123" } });
  }
  await act(async () => { fireEvent.submit(view.container.querySelector("form")); });
  return { notify, view };
}

test.each([LoginPage, RegisterPage])("handles an offline API in %p", async Page => {
  axios.post.mockRejectedValueOnce(new Error("Network Error"));
  const { notify } = await submit(Page);
  expect(notify).toHaveBeenCalledWith(
    expect.stringContaining("połączyć z serwerem"), { variant: "error" }
  );
});

test("successful signup opens the login route", async () => {
  axios.post.mockResolvedValueOnce({ data: "User Registration Successful" });
  const { view } = await submit(RegisterPage);
  view.getByText("/auth/login");
});

test("preserves login and signup messages and hides server errors", () => {
  expect(authError({ response: { status: 403, data: { message: "Błędne dane" } } })).toBe("Błędne dane");
  expect(authError({ response: { status: 409, data: "Konto istnieje" } })).toBe("Konto istnieje");
  expect(authError({ response: { status: 500, data: "<html>" } })).toContain("błąd serwera");
});
