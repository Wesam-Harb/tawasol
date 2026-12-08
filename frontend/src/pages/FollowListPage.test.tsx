import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { FollowListPage } from "./FollowListPage";
import { mockFollowerUser } from "../test/handlers";
import { server } from "../test/server";
import { renderWithProviders } from "../test/utils";

describe("FollowListPage", () => {
  // Protects that the follow button transitions between Follow Back, Following, and Unfollow (on hover) while persisting server state.
  it("switches the follow button between Follow and Unfollow", async () => {
    const user = userEvent.setup();
    let isFollowed = false;

    server.use(
      http.get("*/api/v1/follow/followers", () => {
        return HttpResponse.json({
          status: "success",
          results: 1,
          data: { users: [{ ...mockFollowerUser, isFollowed }] },
        });
      }),
      http.post("*/api/v1/follow/:id", () => {
        isFollowed = true;
        return HttpResponse.json({ status: "success" });
      }),
      http.delete("*/api/v1/follow/:id", () => {
        isFollowed = false;
        return HttpResponse.json({ status: "success" });
      }),
    );

    renderWithProviders(<FollowListPage defaultTab="followers" />);

    const followButton = await screen.findByRole("button", {
      name: /follow back/i,
    });
    await user.click(followButton);

    const unfollowButton = await screen.findByRole("button", {
      name: /unfollow/i,
    });
    await user.unhover(unfollowButton);

    const followingButton = await screen.findByRole("button", {
      name: /following/i,
    });
    await user.hover(followingButton);

    await user.click(
      await screen.findByRole("button", { name: /unfollow/i }),
    );

    expect(
      await screen.findByRole("button", { name: /follow back/i }),
    ).toBeInTheDocument();
  });
});
