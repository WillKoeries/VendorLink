package za.ac.cput.VendorLink.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.view.RedirectView;

@Controller
public class VueSpaController {

    @GetMapping({
            "/",
            "/browse",
            "/pricing",
            "/about",
            "/login",
            "/register",
            "/payment-status",
            "/vendor-dashboard",
            "/organizer-dashboard"
    })
    public String application() {
        return "forward:/index.html";
    }

    @GetMapping("/event/*")
    public String eventDetails() {
        return "forward:/index.html";
    }

    @GetMapping("/about.html")
    public String legacyAbout() {
        return "redirect:/about";
    }

    @GetMapping("/browse-events.html")
    public String legacyBrowse() {
        return "redirect:/browse";
    }

    @GetMapping("/create-event.html")
    public String legacyCreateEvent() {
        return "redirect:/organizer-dashboard?create=true";
    }

    @GetMapping("/event-details.html")
    public String legacyEventDetails(@RequestParam(required = false) String id) {
        return id == null || !id.matches("\\d+") ? "redirect:/browse" : "redirect:/event/" + id;
    }

    @GetMapping("/legal.html")
    public String legacyLegal() {
        return "redirect:/about";
    }

    @GetMapping("/login.html")
    public String legacyLogin() {
        return "redirect:/login";
    }

    @GetMapping("/organizer-dashboard.html")
    public String legacyOrganizerDashboard() {
        return "redirect:/organizer-dashboard";
    }

    @GetMapping("/payment-status.html")
    public RedirectView legacyPaymentStatus(HttpServletRequest request) {
        String query = request.getQueryString();
        return new RedirectView("/payment-status" + (query == null ? "" : "?" + query), true);
    }

    @GetMapping("/pricing.html")
    public String legacyPricing() {
        return "redirect:/pricing";
    }

    @GetMapping("/register.html")
    public String legacyRegister() {
        return "redirect:/register";
    }

    @GetMapping("/vendor-dashboard.html")
    public String legacyVendorDashboard() {
        return "redirect:/vendor-dashboard";
    }
}
