package za.ac.cput.VendorLink;

import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import za.ac.cput.VendorLink.controller.VueSpaController;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class VueSpaControllerTest {
    private final MockMvc mockMvc = MockMvcBuilders.standaloneSetup(new VueSpaController()).build();

    @Test
    void clientRoutesForwardToVueEntry() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(forwardedUrl("/index.html"));

        mockMvc.perform(get("/event/42"))
                .andExpect(status().isOk())
                .andExpect(forwardedUrl("/index.html"));
    }

    @Test
    void legacyPaymentStatusRedirectPreservesQueryParameters() throws Exception {
        mockMvc.perform(get("/payment-status.html")
                        .queryParam("payment", "complete")
                        .queryParam("payment_id", "payment-42"))
                .andExpect(status().isFound())
                .andExpect(redirectedUrl("/payment-status?payment=complete&payment_id=payment-42"));
    }
}
