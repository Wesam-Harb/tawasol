import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { PostCard } from "./PostCard";
import { mockFeedPost } from "../test/handlers";
import { server } from "../test/server";
import { renderWithProviders } from "../test/utils";

describe("PostCard", () => {
  // Protects that a rendered post displays both its text content and author username.
  it("renders the post content and author name", async () => {
    renderWithProviders(<PostCard post={mockFeedPost} />);

    expect(
      screen.getByText("Hello from the Tawasol feed!"),
    ).toBeInTheDocument();
    expect(screen.getByText("bob_dev")).toBeInTheDocument();
  });

  // Protects that clicking the like button toggles liked state, updates the counter, and sends like/unlike requests.
  it("toggles the like button state and updates the counter", async () => {
    const user = userEvent.setup();
    const likeRequests: string[] = [];

    server.use(
      http.post("*/api/v1/like/:id", () => {
        likeRequests.push("POST");
        return HttpResponse.json({ status: "success" });
      }),
      http.delete("*/api/v1/like/:id", () => {
        likeRequests.push("DELETE");
        return HttpResponse.json({ status: "success" });
      }),
    );

    renderWithProviders(<PostCard post={mockFeedPost} />);

    const likeButton = screen.getByRole("button", { name: "5" });
    await user.click(likeButton);

    expect(screen.getByRole("button", { name: "6" })).toBeInTheDocument();
    await waitFor(() => expect(likeRequests).toEqual(["POST"]));

    await user.click(screen.getByRole("button", { name: "6" }));

    expect(screen.getByRole("button", { name: "5" })).toBeInTheDocument();
    await waitFor(() => expect(likeRequests).toEqual(["POST", "DELETE"]));
  });
});
