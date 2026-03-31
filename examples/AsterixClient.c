#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <curl/curl.h>

// Note: Requires libcurl. Compile with: gcc AsterixClient.c -lcurl -o asterix_client

int main(void) {
    CURL *curl;
    CURLcode res;
    
    curl_global_init(CURL_GLOBAL_ALL);
    curl = curl_easy_init();
    
    if(curl) {
        printf("Connecting to local AsterixDB instance...\n");
        curl_easy_setopt(curl, CURLOPT_URL, "http://localhost:19002/query/service");
        
        struct curl_slist *headers = NULL;
        headers = curl_slist_append(headers, "Content-Type: application/json");
        curl_easy_setopt(curl, CURLOPT_HTTPHEADER, headers);
        
        // The SQL++ Query payload
        const char *data = "{\"statement\": \"SELECT region, SUM(sales) AS total_sales FROM sales_data GROUP BY region;\"}";
        curl_easy_setopt(curl, CURLOPT_POSTFIELDS, data);
        
        // Execute the request
        res = curl_easy_perform(curl);
        
        if(res != CURLE_OK) {
            fprintf(stderr, "curl_easy_perform() failed: %s\n", curl_easy_strerror(res));
            fprintf(stderr, "Ensure AsterixDB is running on localhost:19002\n");
        } else {
            printf("\nQuery Executed Successfully.\n");
        }
        
        curl_slist_free_all(headers);
        curl_easy_cleanup(curl);
    }
    
    curl_global_cleanup();
    return 0;
}
