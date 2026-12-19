using Microsoft.Playwright;

namespace DRYL.BrowserTests;

/// <summary>
/// The panel is portalled to &lt;body&gt;, so it does not leave the page with its anchor.
/// Blazor removes the anchor before the component's disposal reaches the browser.
/// </summary>
[Collection("Browser")]
public sealed class PopoverTests(BrowserFixture browser)
{
    private const string Panel = "body > .popover-panel[aria-label='Fixture popover']";

    [Theory]
    [InlineData("dark", false, false)]
    [InlineData("light", false, false)]
    [InlineData("dark", true, false)]
    [InlineData("dark", false, true)]
    [InlineData("dark", true, true)]
    public Task Panel_leaves_with_the_bar_that_held_its_trigger(string mode, bool fromInside, bool reduced) =>
        browser.RunAsync($"{nameof(Panel_leaves_with_the_bar_that_held_its_trigger)}-{fromInside}-{reduced}", mode, async page =>
        {
            var errors = new List<string>();
            page.PageError += (_, error) => errors.Add(error);

            // Twice: a panel left behind the first time must not break the second.
            for (var round = 0; round < 2; round++)
            {
                await page.Locator("#popover-trigger").ClickAsync();
                await Assertions.Expect(page.Locator("#popover-inside")).ToBeVisibleAsync();

                // Outside: the press closes the popover, the click hides the bar around it.
                // Inside: the bar goes while the popover is still open.
                await page.Locator(fromInside ? "#popover-inside" : "#popover-bar-hide").ClickAsync();
                await Assertions.Expect(page.Locator("#popover-bar-state")).ToHaveTextAsync("hidden");
                await Assertions.Expect(page.Locator("#popover-trigger")).ToHaveCountAsync(0);
                await Assertions.Expect(page.Locator(Panel)).ToHaveCountAsync(0, new() { Timeout = 2000 });

                // Its outside-press listener has gone too: no call into a disposed component.
                await page.Locator("#popover-scene h2").ClickAsync();
                await page.Locator("#popover-bar-show").ClickAsync();
                await Assertions.Expect(page.Locator("#popover-trigger")).ToBeVisibleAsync();
            }

            Assert.Empty(errors);
        }, reduced ? ReducedMotion.Reduce : ReducedMotion.NoPreference);
}
