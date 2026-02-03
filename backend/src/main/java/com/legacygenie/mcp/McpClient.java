package com.legacygenie.mcp;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.legacygenie.config.McpConfig;
import com.legacygenie.model.UserSession;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class McpClient {

    private final McpConfig config;
    private final ObjectMapper objectMapper;
    private final WebClient.Builder webClientBuilder;

    /**
     * Get available tools from MCP server
     */
    public List<McpTool> getAvailableTools() {
        // For MVP, return hardcoded tool definitions
        // In production, this would query the MCP server via tools/list
        return getHardcodedTools();
    }

    /**
     * Execute a tool on the MCP server
     */
    public Object executeTool(String toolName, Map<String, Object> arguments, UserSession session) {
        log.info("Executing MCP tool: {} with args: {}", toolName, arguments);

        try {
            WebClient client = webClientBuilder
                    .baseUrl(config.getServerUrl())
                    .build();

            // Add credentials from session to arguments
            ObjectNode requestBody = objectMapper.createObjectNode();
            requestBody.put("tool", toolName);
            requestBody.set("arguments", objectMapper.valueToTree(arguments));

            // Add session credentials for mainframe auth
            ObjectNode credentials = requestBody.putObject("credentials");
            credentials.put("host", session.getHost());
            credentials.put("port", session.getPort());
            credentials.put("user", session.getUsername());
            credentials.put("password", session.getPassword());
            credentials.put("rejectUnauthorized", session.isRejectUnauthorized());

            String response = client.post()
                    .uri("/tools/execute")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody.toString())
                    .retrieve()
                    .bodyToMono(String.class)
                    .timeout(Duration.ofSeconds(config.getTimeoutSeconds()))
                    .block();

            return objectMapper.readValue(response, Object.class);

        } catch (Exception e) {
            log.error("Failed to execute MCP tool: {}", toolName, e);
            return Map.of(
                    "error", true,
                    "message", "Failed to execute tool: " + e.getMessage()
            );
        }
    }

    private List<McpTool> getHardcodedTools() {
        List<McpTool> tools = new ArrayList<>();

        // Dataset tools
        tools.add(McpTool.builder()
                .name("dataset_list")
                .description("List datasets matching a pattern on the mainframe")
                .inputSchema(Map.of(
                        "type", "object",
                        "properties", Map.of(
                                "pattern", Map.of(
                                        "type", "string",
                                        "description", "Dataset name pattern (e.g., 'USER.*')"
                                ),
                                "attributes", Map.of(
                                        "type", "boolean",
                                        "description", "Include extended attributes"
                                )
                        ),
                        "required", List.of("pattern")
                ))
                .build());

        tools.add(McpTool.builder()
                .name("dataset_read")
                .description("Read contents of a dataset or PDS member")
                .inputSchema(Map.of(
                        "type", "object",
                        "properties", Map.of(
                                "datasetName", Map.of(
                                        "type", "string",
                                        "description", "Fully qualified dataset name"
                                )
                        ),
                        "required", List.of("datasetName")
                ))
                .build());

        tools.add(McpTool.builder()
                .name("dataset_write")
                .description("Write content to an EXISTING dataset or PDS member. Cannot create new datasets.")
                .inputSchema(Map.of(
                        "type", "object",
                        "properties", Map.of(
                                "datasetName", Map.of(
                                        "type", "string",
                                        "description", "Target dataset name (must already exist)"
                                ),
                                "content", Map.of(
                                        "type", "string",
                                        "description", "Content to write"
                                )
                        ),
                        "required", List.of("datasetName", "content")
                ))
                .build());

        tools.add(McpTool.builder()
                .name("dataset_create")
                .description("Create a new dataset (PDS or sequential). Use this tool to create datasets - do NOT use job_submit with JCL.")
                .inputSchema(Map.of(
                        "type", "object",
                        "properties", Map.of(
                                "datasetName", Map.of(
                                        "type", "string",
                                        "description", "Name of the dataset to create (e.g., 'USER.NEW.DATASET')"
                                ),
                                "datasetType", Map.of(
                                        "type", "string",
                                        "description", "Type of dataset: PARTITIONED (PDS), SEQUENTIAL, or PARTITIONED_EXTENDED (PDSE)",
                                        "enum", List.of("PARTITIONED", "SEQUENTIAL", "PARTITIONED_EXTENDED")
                                ),
                                "primary", Map.of(
                                        "type", "integer",
                                        "description", "Primary space allocation (default: 10)"
                                ),
                                "secondary", Map.of(
                                        "type", "integer",
                                        "description", "Secondary space allocation (default: 5)"
                                ),
                                "directoryBlocks", Map.of(
                                        "type", "integer",
                                        "description", "Number of directory blocks for PDS (default: 10)"
                                ),
                                "recordFormat", Map.of(
                                        "type", "string",
                                        "description", "Record format: FB, VB, F, V, U (default: FB)",
                                        "enum", List.of("FB", "VB", "F", "V", "U")
                                ),
                                "recordLength", Map.of(
                                        "type", "integer",
                                        "description", "Logical record length (default: 80)"
                                ),
                                "blockSize", Map.of(
                                        "type", "integer",
                                        "description", "Block size (default: 27920)"
                                )
                        ),
                        "required", List.of("datasetName", "datasetType")
                ))
                .build());

        tools.add(McpTool.builder()
                .name("dataset_delete")
                .description("Delete a dataset or PDS member")
                .inputSchema(Map.of(
                        "type", "object",
                        "properties", Map.of(
                                "datasetName", Map.of(
                                        "type", "string",
                                        "description", "Dataset name to delete"
                                ),
                                "memberName", Map.of(
                                        "type", "string",
                                        "description", "Optional member name if deleting a PDS member"
                                )
                        ),
                        "required", List.of("datasetName")
                ))
                .build());

        tools.add(McpTool.builder()
                .name("dataset_members_list")
                .description("List members of a PDS/PDSE")
                .inputSchema(Map.of(
                        "type", "object",
                        "properties", Map.of(
                                "datasetName", Map.of(
                                        "type", "string",
                                        "description", "PDS dataset name"
                                ),
                                "pattern", Map.of(
                                        "type", "string",
                                        "description", "Optional pattern to filter members"
                                )
                        ),
                        "required", List.of("datasetName")
                ))
                .build());

        // Job tools
        tools.add(McpTool.builder()
                .name("job_list")
                .description("List jobs by owner or prefix")
                .inputSchema(Map.of(
                        "type", "object",
                        "properties", Map.of(
                                "owner", Map.of(
                                        "type", "string",
                                        "description", "Job owner filter"
                                ),
                                "prefix", Map.of(
                                        "type", "string",
                                        "description", "Job name prefix filter"
                                )
                        )
                ))
                .build());

        tools.add(McpTool.builder()
                .name("job_submit")
                .description("Submit a JCL job for execution. Use datasetName to submit from a PDS member (preferred), or jcl for inline JCL.")
                .inputSchema(Map.of(
                        "type", "object",
                        "properties", Map.of(
                                "datasetName", Map.of(
                                        "type", "string",
                                        "description", "PDS member containing JCL to submit (e.g., 'USER.JCLLIB(MYJOB)'). Preferred method."
                                ),
                                "jcl", Map.of(
                                        "type", "string",
                                        "description", "Inline JCL string to submit. Only use if JCL is not in a dataset."
                                )
                        )
                ))
                .build());

        tools.add(McpTool.builder()
                .name("job_status")
                .description("Get the status of a job")
                .inputSchema(Map.of(
                        "type", "object",
                        "properties", Map.of(
                                "jobId", Map.of(
                                        "type", "string",
                                        "description", "Job ID"
                                ),
                                "jobName", Map.of(
                                        "type", "string",
                                        "description", "Job name"
                                )
                        ),
                        "required", List.of("jobId", "jobName")
                ))
                .build());

        tools.add(McpTool.builder()
                .name("job_output")
                .description("Get job spool output")
                .inputSchema(Map.of(
                        "type", "object",
                        "properties", Map.of(
                                "jobId", Map.of(
                                        "type", "string",
                                        "description", "Job ID"
                                ),
                                "jobName", Map.of(
                                        "type", "string",
                                        "description", "Job name"
                                )
                        ),
                        "required", List.of("jobId", "jobName")
                ))
                .build());

        tools.add(McpTool.builder()
                .name("job_cancel")
                .description("Cancel a running job or purge a completed job from the spool")
                .inputSchema(Map.of(
                        "type", "object",
                        "properties", Map.of(
                                "jobId", Map.of(
                                        "type", "string",
                                        "description", "Job ID (e.g., 'JOB12345')"
                                ),
                                "jobName", Map.of(
                                        "type", "string",
                                        "description", "Job name"
                                ),
                                "purge", Map.of(
                                        "type", "boolean",
                                        "description", "If true, purge the job from spool after cancellation (default: false)"
                                )
                        ),
                        "required", List.of("jobId", "jobName")
                ))
                .build());

        return tools;
    }
}
