from playwright.sync_api import sync_playwright, expect
import time

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page()

    # Route to delay clients API to verify loading state
    def handle_route(route):
        print("Intercepted clients request, delaying...")
        time.sleep(1) # Delay 1s
        route.continue_()

    # Match api/v1/clients
    page.route("**/api/v1/clients*", handle_route)

    print("Navigating to http://localhost:5173/clients")
    # Navigate to clients page
    page.goto("http://localhost:5173/clients")

    # 1. Verify Loading State
    print("Checking for loading spinner...")
    # The loader should be visible while request is pending
    loader = page.locator("svg.animate-spin")
    try:
        # We expect it to be visible briefly
        expect(loader).to_be_visible(timeout=3000)
        print("✅ Loading spinner is visible")
        page.screenshot(path="verification/loading.png")
    except Exception as e:
        print(f"❌ Loading spinner not visible: {e}")

    # Wait for page to load content
    print("Waiting for table...")
    try:
        page.wait_for_selector("table", timeout=5000)
        print("✅ Table loaded")
    except Exception as e:
        print(f"❌ Table did not load: {e}")
        # Even if table doesn't load (e.g. error), we can check search input

    # 2. Verify Search Input Accessibility
    print("Checking search input accessibility...")
    search_input = page.get_by_label("Mandanten suchen")
    try:
        expect(search_input).to_be_visible()
        print("✅ Search input found by label 'Mandanten suchen'")
    except Exception as e:
        print(f"❌ Search input not found by label: {e}")

    # 3. Verify Icons (Search icon hidden)
    # The search icon is an svg preceding the input
    # We can try to find it by class or order
    search_icon = page.locator(".lucide-search").first
    if search_icon.count() > 0:
        aria_hidden = search_icon.get_attribute("aria-hidden")
        if aria_hidden == "true":
            print("✅ Search icon has aria-hidden='true'")
        else:
            print(f"❌ Search icon missing aria-hidden (value: {aria_hidden})")

    # Take final screenshot
    page.screenshot(path="verification/clients_page.png")
    print("📸 Screenshot saved to verification/clients_page.png")

    browser.close()

if __name__ == "__main__":
    with sync_playwright() as playwright:
        run(playwright)
