#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// A rudimentary C program to format AsterixDB JSON results.
// Compile: gcc DataFormatter.c -o DataFormatter

int main() {
    char buffer[4096];
    size_t length = fread(buffer, 1, sizeof(buffer) - 1, stdin);
    buffer[length] = '\0';

    // A real formatter would parse the JSON, but we just print it beautified or mapped
    // For this example, we simply echo it with a header to prove C processing.
    
    printf("{\n  \"status\": \"processed_by_c\",\n");
    
    // Quick and dirty string manipulation for demonstration
    char* dataStart = strstr(buffer, "\"results\":");
    if (dataStart) {
        printf("  %s\n", dataStart);
    } else {
        printf("  \"results\": []\n}");
    }

    return 0;
}
