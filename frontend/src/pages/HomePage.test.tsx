import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { HomePage } from "./HomePage";
import { server } from "../test/server";
import { renderWithProviders } from "../test/utils";

describe("HomePage", () => {
  // Protects that the Post button stays disabled for empty or whitespace-only input and sends no create request.
  it("disables the Post button for empty or whitespace-only input without sending a request", async () => {
    const user = userEvent.setup();
    let createRequests = 0;

    server.use(
      http.post("*/api/v1/post/create", () => {
        createRequests += 1;
        return HttpResponse.json({ status: "success" }, { status: 201 });
      }),
    );

    renderWithProviders(<HomePage />);

    const input = await screen.findByPlaceholderText("What's happening?");
    const submitButton = screen.getByRole("button", { name: /^post$/i });

    expect(submitButton).toBeDisabled();

    await user.type(input, "   ");
    expect(submitButton).toBeDisabled();

    await user.click(submitButton);
    expect(createRequests).toBe(0);
  });

  // Protects that loading, error (with retry), and empty feed states render distinctly instead of masking failures.
  it("renders loading and error states correctly for the feed", async () => {
    const user = userEvent.setup();

    server.use(
      http.get("*/api/v1/post/home", async () => {
        await delay("infinite");
        return HttpResponse.json({ status: "success", data: { posts: [] } });
      }),
    );

    const { unmount } = renderWithProviders(<HomePage />);

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Loading feed...",
    );
    expect(
      screen.queryByText("You're new to Tawasol"),
    ).not.toBeInTheDocument();

    unmount();

    server.use(
      http.get("*/api/v1/post/home", () => {
        return HttpResponse.json(
          { status: "error", message: "Failed to load posts" },
          { status: 500 },
        );
      }),
    );

    renderWithProviders(<HomePage />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Failed to load feed");
    expect(
      screen.queryByText("You're new to Tawasol"),
    ).not.toBeInTheDocument();

    server.use(
      http.get("*/api/v1/post/home", () => {
        return HttpResponse.json({
          status: "success",
          results: 0,
          data: { posts: [] },
          pagination: {
            page: 1,
            limit: 15,
            total: 0,
            totalPages: 0,
            hasMore: false,
          },
        });
      }),
    );

    await user.click(screen.getByRole("button", { name: /retry/i }));

    expect(
      await screen.findByText("You're new to Tawasol"),
    ).toBeInTheDocument();
  });
});
