// Made by "npm run api:types". Do not edit.
export interface paths {
    "/api/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Is the process running? */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["HealthSchemaResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/health/ready": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Can the process reach the database? */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["HealthSchemaResponse"];
                    };
                };
                /** @description Database not available */
                503: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    doc_type?: string | null;
                    status?: string | null;
                    project_id?: string | null;
                    mine?: boolean;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DocumentOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents/types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** For filters, and for choosing what a workflow is about. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DocumentTypeOutputListResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents/{document_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                document_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    document_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DocumentDetailResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents/{document_id}/history": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                document_id: string;
            };
            cookie?: never;
        };
        /** The timeline, oldest first. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    event_type?: string | null;
                    user_id?: string | null;
                };
                header?: never;
                path: {
                    document_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TimelineEntryPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents/{document_id}/events": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                document_id: string;
            };
            cookie?: never;
        };
        /** The same history with every technical detail. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    event_type?: string | null;
                    user_id?: string | null;
                };
                header?: never;
                path: {
                    document_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["EventOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents/{document_id}/revisions": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                document_id: string;
            };
            cookie?: never;
        };
        /** Newest first. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                };
                header?: never;
                path: {
                    document_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RevisionOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents/{document_id}/revisions/{revision_no}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                document_id: string;
                revision_no: number;
            };
            cookie?: never;
        };
        /** The full content at that time, and what changed from the one before. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    document_id: string;
                    revision_no: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RevisionDetailResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents/{document_id}/attachments": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                document_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    document_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AttachmentOutputListResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        /** Send the file as multipart/form-data in the field 'file'. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    document_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "multipart/form-data": components["schemas"]["AttachmentInput"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AttachmentOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/documents/{document_id}/attachments/{attachment_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                document_id: string;
                attachment_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    document_id: string;
                    attachment_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/octet-stream": string;
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    document_id: string;
                    attachment_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DoneResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/inbox": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Waiting for me, from all my companies: decisions to make and questions to answer. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TaskOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/tasks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** All my tasks, also finished ones. Filter by document to show its buttons. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    status?: string | null;
                    document_id?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TaskOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/tasks/{task_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                task_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    task_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TaskOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/tasks/{task_id}/candidates": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                task_id: string;
            };
            cookie?: never;
        };
        /** People who can take this task, for delegate and reassign. At most 50. */
        get: {
            parameters: {
                query?: {
                    q?: string | null;
                };
                header?: never;
                path: {
                    task_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ColleagueListResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/tasks/{task_id}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                task_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Sending the same decision twice is safe. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    task_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["DecisionInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TaskOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/tasks/{task_id}/reject": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                task_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Final: the document cannot be sent again. Use return for corrections. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    task_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["DecisionWithReason"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TaskOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/tasks/{task_id}/return": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                task_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    task_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["DecisionWithReason"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TaskOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/tasks/{task_id}/clarification": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                task_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Ask the requester a question before deciding. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    task_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["DecisionWithReason"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TaskOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/tasks/{task_id}/clarification-reply": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                task_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    task_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ReplyInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TaskOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/tasks/{task_id}/delegate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                task_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Pass this task to a colleague. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    task_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["DelegateInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TaskOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Every approval cycle of one document: levels, people and decisions. */
        get: {
            parameters: {
                query: {
                    document_id: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CycleOutputListResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/instances": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** status=CONFIG_ERROR lists the documents that wait because nobody can approve. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    status?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["InstanceOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/instances/{instance_id}/candidates": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                instance_id: string;
            };
            cookie?: never;
        };
        /** People who can stand in at the blocked level. At most 50. */
        get: {
            parameters: {
                query?: {
                    q?: string | null;
                };
                header?: never;
                path: {
                    instance_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ColleagueListResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/instances/{instance_id}/retry": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                instance_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** After fixing the setup. The answer shows whether it is still blocked. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    instance_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["RetryInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["InstanceOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/tasks/{task_id}/reassign": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                task_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Returns the new person's task. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    task_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ReassignInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TaskOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/roles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Role names, to choose approvers. What a role allows stays with Company Admins. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RoleNamePageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/workflows": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    doc_type?: string | null;
                    status?: "DRAFT" | "ACTIVE" | "INACTIVE" | null;
                    project_id?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["WorkflowOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        /** Creates a draft. It has no effect until it is activated. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["WorkflowCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["WorkflowDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/workflows/{workflow_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                workflow_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    workflow_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["WorkflowDetailResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        /** Editing a workflow that is or was active returns a new draft with its own ID. */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    workflow_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["WorkflowUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["WorkflowDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        /** Drafts only. */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    workflow_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DoneResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/workflows/{workflow_id}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                workflow_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Replaces the active version of the same workflow. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    workflow_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["RowVersion"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["WorkflowDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/workflows/{workflow_id}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                workflow_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    workflow_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["RowVersion"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["WorkflowDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/workflows/{workflow_id}/preview": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                workflow_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Who would approve an example document. Works for drafts too. Changes nothing. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    workflow_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["PreviewInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PreviewOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/colleagues": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Names to choose from, for people who approve something or set approvals up. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ColleaguePageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/delegations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    current?: boolean;
                    everyone?: boolean;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DelegationOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        /** My approvals in this company go to a colleague between two dates. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["DelegationInput"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DelegationOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/approvals/delegations/{delegation_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                delegation_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    delegation_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DoneResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["LoginInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TokensOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Exchange the refresh token for new tokens. Each one works once. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["RefreshInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TokensOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["RefreshInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DoneResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/logout-all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DoneResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/forgot-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Same answer whether or not the email has an account. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ForgotPasswordInput"];
                };
            };
            responses: {
                /** @description Accepted */
                202: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DoneResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/reset-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Choose a password with the token from an invitation or reset link. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ResetPasswordInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DoneResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/change-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Other devices are signed out. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ChangePasswordInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DoneResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MeOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SessionOutputListResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/sessions/{session_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    session_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DoneResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                    department_id?: string | null;
                    project_id?: string | null;
                    role_id?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        /** Returns a one-time link with which the person chooses their password. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["UserCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserCreatedResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/{user_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    user_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    user_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["UserUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/{user_id}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    user_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/{user_id}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Ends access to this company only. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    user_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/{user_id}/password-link": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    user_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PasswordLinkResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/{user_id}/assignments": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        /** The person's roles, for the whole company and per project. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    user_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AssignmentsOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        /** Replaces the person's roles in this company. */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    user_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["AssignmentsInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AssignmentsOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/{user_id}/lock": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Super Admin: block the account everywhere and sign it out. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    user_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DoneResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/users/{user_id}/unlock": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    user_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DoneResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/companies": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Super Admin: all companies. Others: the companies they belong to. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CompanyOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CompanyCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CompanyOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/companies/{company_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                company_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    company_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CompanyOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    company_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CompanyUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CompanyOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/companies/{company_id}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                company_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    company_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CompanyOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/companies/{company_id}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                company_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Its users lose access at once. No data is deleted. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    company_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CompanyOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/companies/{company_id}/settings": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                company_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    company_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CompanySettingsResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        /** Company Admin or Super Admin. */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    company_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CompanySettings"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CompanySettingsResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/companies/{company_id}/admins": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                company_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    company_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserOutputListResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    company_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["AdminCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserCreatedResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/companies/{company_id}/admins/{user_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                company_id: string;
                user_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    company_id: string;
                    user_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DoneResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/projects": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The projects this user belongs to, or all of them with company-wide rights. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProjectOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ProjectCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProjectOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/projects/{project_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                project_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    project_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProjectOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    project_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ProjectUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProjectOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/projects/{project_id}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                project_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    project_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProjectOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/projects/{project_id}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                project_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    project_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProjectOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/projects/{project_id}/members": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                project_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    project_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserOutputListResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    project_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["MemberInput"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/projects/{project_id}/available-members": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                project_id: string;
            };
            cookie?: never;
        };
        /** People who can still be added. Does not need the right to see all users. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                };
                header?: never;
                path: {
                    project_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ColleagueOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/projects/{project_id}/members/{user_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                project_id: string;
                user_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    project_id: string;
                    user_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DoneResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/departments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DepartmentOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["DepartmentCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DepartmentOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/departments/{department_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                department_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    department_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DepartmentOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    department_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["DepartmentUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DepartmentOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/roles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RoleOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["RoleCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RoleOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/roles/{role_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                role_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    role_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RoleOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    role_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["RoleUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RoleOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    role_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DoneResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/roles/{role_id}/permissions": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                role_id: string;
            };
            cookie?: never;
        };
        get?: never;
        /** Replaces the role's permissions. */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    role_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["RolePermissionsInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RoleOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/permissions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Every permission a role can contain. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PermissionModuleListResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/permissions/mine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** My rights in the selected company and in each project. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MyPermissionsResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/cost-centres": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Members see the ones they can use. For a requisition form, send project_id,
         *     include_company_wide=true and is_active=true.
         */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                    project_id?: string | null;
                    /** @description With project_id: also those every project can use */
                    include_company_wide?: boolean;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CostCentreOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CostCentreCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CostCentreOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/cost-centres/{cost_centre_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                cost_centre_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    cost_centre_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CostCentreOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    cost_centre_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CostCentreUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CostCentreOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/cost-centres/{cost_centre_id}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                cost_centre_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    cost_centre_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CostCentreOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/cost-centres/{cost_centre_id}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                cost_centre_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** It can no longer be chosen. Existing documents keep it. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    cost_centre_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CostCentreOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                    category_id?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProductOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ProductCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProductOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/products/{product_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                product_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    product_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProductOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    product_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ProductUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProductOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/products/{product_id}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                product_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    product_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProductOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/products/{product_id}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                product_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** It can no longer be chosen. Existing documents keep it. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    product_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProductOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/products/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CategoryOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CategoryCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CategoryOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/products/categories/{category_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                category_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    category_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CategoryUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CategoryOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/products/units": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UnitOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["UnitCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UnitOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/products/units/{unit_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                unit_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    unit_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["UnitUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UnitOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SupplierOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SupplierCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SupplierOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/{supplier_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                supplier_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    supplier_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SupplierOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    supplier_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SupplierUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SupplierOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/{supplier_id}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                supplier_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    supplier_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SupplierOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/{supplier_id}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                supplier_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** It can no longer be chosen. Existing orders keep it. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    supplier_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SupplierOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/{supplier_id}/bank-details": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                supplier_id: string;
            };
            cookie?: never;
        };
        /** The full account number. Each look is written to the audit log. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    supplier_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BankDetailsOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    supplier_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["BankDetailsInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BankDetailsOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/requisitions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    status?: string | null;
                    project_id?: string | null;
                    department_id?: string | null;
                    cost_centre_id?: string | null;
                    priority?: "LOW" | "NORMAL" | "HIGH" | "URGENT" | null;
                    mine?: boolean;
                    /** @description Only those with a quantity that can still be ordered */
                    convertible?: boolean;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RequisitionOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        /** Saves a draft. Send an Idempotency-Key header, so that a retry creates nothing new. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["RequisitionCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RequisitionDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/requisitions/{requisition_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                requisition_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    requisition_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RequisitionDetailResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        /** The items sent replace the items stored. */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    requisition_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["RequisitionUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RequisitionDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/requisitions/{requisition_id}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                requisition_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    requisition_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SubmitInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RequisitionDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/requisitions/{requisition_id}/resubmit": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                requisition_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** After a return. The same as submit. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    requisition_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SubmitInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RequisitionDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/requisitions/{requisition_id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                requisition_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    requisition_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CancelInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RequisitionDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/requisitions/{requisition_id}/convertible-items": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                requisition_id: string;
            };
            cookie?: never;
        };
        /** Lines that can still be ordered, with their balance. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    requisition_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ConvertibleItemListResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/purchase-orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    status?: string | null;
                    project_id?: string | null;
                    supplier_id?: string | null;
                    requisition_id?: string | null;
                    mine?: boolean;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OrderOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/purchase-orders/from-requisition": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Saves a draft from one or more requisitions of the same project. Send an
         *     Idempotency-Key header, so that a retry creates nothing new.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["OrderCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OrderDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/purchase-orders/suppliers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Active suppliers to choose from. Needs no right to the supplier list itself. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SupplierChoicePageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/purchase-orders/{order_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                order_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    order_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OrderDetailResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        /** The items sent replace the items stored. */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    order_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["OrderUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OrderDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/purchase-orders/{order_id}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                order_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    order_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SubmitInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OrderDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/purchase-orders/{order_id}/resubmit": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                order_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** After a return. The same as submit. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    order_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SubmitInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OrderDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/purchase-orders/{order_id}/issue": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                order_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    order_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SubmitInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OrderDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/purchase-orders/{order_id}/revise": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                order_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Opens an issued order for a change. The issued revision stays valid meanwhile. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    order_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ReviseInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OrderDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/purchase-orders/{order_id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                order_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    order_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CancelInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OrderDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/procurement/dashboard": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Counts and amounts of the documents this user may view. */
        get: {
            parameters: {
                query?: {
                    project_id?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DashboardOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/procurement/traceability/{document_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                document_id: string;
            };
            cookie?: never;
        };
        /** Which orders came from a requisition, or which requisitions are behind an order. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    document_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TracedRequisitionListResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CustomerOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CustomerCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CustomerOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/{customer_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                customer_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    customer_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CustomerOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    customer_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CustomerUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CustomerOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/{customer_id}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                customer_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    customer_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CustomerOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/{customer_id}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                customer_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** It can no longer be chosen. Existing dispatches keep it. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    customer_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CustomerOutputResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/transport/vehicles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VehicleOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["VehicleInput"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VehicleOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/transport/vehicles/{vehicle_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vehicle_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    vehicle_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["VehicleUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VehicleOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/transport/drivers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DriverOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["DriverInput"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DriverOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/transport/drivers/{driver_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                driver_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    driver_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["DriverUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DriverOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/transport/transporters": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TransporterOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["TransporterInput"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TransporterOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/transport/transporters/{transporter_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                transporter_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    transporter_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["TransporterUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TransporterOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/locations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    is_active?: boolean | null;
                    project_id?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LocationOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["LocationCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LocationOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/locations/{location_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                location_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    location_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["LocationUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LocationOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/balances": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    project_id?: string | null;
                    location_id?: string | null;
                    product_id?: string | null;
                    q?: string | null;
                    include_empty?: boolean;
                    page?: number;
                    page_size?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BalanceOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/balances/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The same list as a CSV file for Excel. */
        get: {
            parameters: {
                query?: {
                    project_id?: string | null;
                    location_id?: string | null;
                    product_id?: string | null;
                    q?: string | null;
                    include_empty?: boolean;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "text/csv": string;
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/movements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Newest first. */
        get: {
            parameters: {
                query?: {
                    project_id?: string | null;
                    location_id?: string | null;
                    product_id?: string | null;
                    q?: string | null;
                    date_from?: string | null;
                    date_to?: string | null;
                    page?: number;
                    page_size?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MovementOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/movements/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The same list as a CSV file for Excel. */
        get: {
            parameters: {
                query?: {
                    project_id?: string | null;
                    location_id?: string | null;
                    product_id?: string | null;
                    q?: string | null;
                    date_from?: string | null;
                    date_to?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "text/csv": string;
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock-adjustments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    status?: string | null;
                    project_id?: string | null;
                    location_id?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VoucherOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        /**
         * Saves a draft. Send an Idempotency-Key header, so that a retry creates
         *     nothing new.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["AdjustmentFields"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VoucherDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock-adjustments/{voucher_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                voucher_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    voucher_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VoucherDetailResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    voucher_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["AdjustmentUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VoucherDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock-adjustments/{voucher_id}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                voucher_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Changes the stock. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    voucher_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SubmitInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VoucherDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock-adjustments/{voucher_id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                voucher_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** After confirming, this also undoes the change in stock. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    voucher_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CancelInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VoucherDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/goods-issues": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    status?: string | null;
                    project_id?: string | null;
                    location_id?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VoucherOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        /**
         * Saves a draft. Send an Idempotency-Key header, so that a retry creates
         *     nothing new.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["IssueFields"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VoucherDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/goods-issues/{voucher_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                voucher_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    voucher_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VoucherDetailResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    voucher_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["IssueUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VoucherDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/goods-issues/{voucher_id}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                voucher_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Changes the stock. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    voucher_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SubmitInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VoucherDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/goods-issues/{voucher_id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                voucher_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** After confirming, this also undoes the change in stock. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    voucher_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CancelInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VoucherDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/gate-entries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    status?: string | null;
                    project_id?: string | null;
                    vehicle_id?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GateOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["GateCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GateDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/gate-entries/{entry_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entry_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    entry_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GateDetailResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        /** While the truck is inside, e.g. to add its weights. */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    entry_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["GateUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GateDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/gate-entries/{entry_id}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entry_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** The truck leaves. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    entry_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SubmitInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GateDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/gate-entries/{entry_id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entry_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    entry_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CancelInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GateDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/dispatches": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    q?: string | null;
                    status?: string | null;
                    kind?: "CUSTOMER" | "TRANSFER" | "INBOUND" | null;
                    project_id?: string | null;
                    vehicle_id?: string | null;
                    customer_id?: string | null;
                    product_id?: string | null;
                    /** @description Day it was sent */
                    date_from?: string | null;
                    date_to?: string | null;
                    page?: number;
                    page_size?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DispatchOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        /** Saves a draft. Send an Idempotency-Key header, so that a retry creates nothing new. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["DispatchCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DispatchDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/dispatches/customers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Active customers to choose from. Needs no right to the customer list itself. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CustomerChoicePageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/dispatches/purchase-orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Issued orders with goods still to come, for an INBOUND dispatch. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    project_id?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ReceivableOrderPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/dispatches/report": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Trips and kilograms by truck, product, day or destination. At most 1000 rows. */
        get: {
            parameters: {
                query?: {
                    q?: string | null;
                    status?: string | null;
                    kind?: "CUSTOMER" | "TRANSFER" | "INBOUND" | null;
                    project_id?: string | null;
                    vehicle_id?: string | null;
                    customer_id?: string | null;
                    product_id?: string | null;
                    /** @description Day it was sent */
                    date_from?: string | null;
                    date_to?: string | null;
                    group_by?: "vehicle" | "product" | "date" | "destination";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ReportOutputResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/dispatches/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Every line of every truck that left, as a CSV file for Excel. */
        get: {
            parameters: {
                query?: {
                    q?: string | null;
                    status?: string | null;
                    kind?: "CUSTOMER" | "TRANSFER" | "INBOUND" | null;
                    project_id?: string | null;
                    vehicle_id?: string | null;
                    customer_id?: string | null;
                    product_id?: string | null;
                    /** @description Day it was sent */
                    date_from?: string | null;
                    date_to?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "text/csv": string;
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/dispatches/{dispatch_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                dispatch_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    dispatch_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DispatchDetailResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    dispatch_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["DispatchUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DispatchDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/dispatches/{dispatch_id}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                dispatch_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** The truck leaves. Takes the goods out of stock. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    dispatch_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SubmitInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DispatchDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/dispatches/{dispatch_id}/deliver": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                dispatch_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Only for customers. Our own stores write a goods receipt note. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    dispatch_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["DeliverInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DispatchDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/dispatches/{dispatch_id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                dispatch_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Puts the goods back into stock, if the truck had left. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    dispatch_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CancelInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DispatchDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/grns": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    status?: string | null;
                    project_id?: string | null;
                    location_id?: string | null;
                    purchase_order_id?: string | null;
                    dispatch_id?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GrnOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        /** Saves a draft. Send an Idempotency-Key header, so that a retry creates nothing new. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["GrnCreate"];
                };
            };
            responses: {
                /** @description Created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GrnDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/grns/purchase-orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Issued orders with goods still to come. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    project_id?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ReceivableOrderPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/grns/incoming": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Trucks on their way to a store where this user may write receipts. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    project_id?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DispatchDetailPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/grns/gate-entries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Trucks that came in, to choose the one the goods were on. */
        get: {
            parameters: {
                query?: {
                    page?: number;
                    page_size?: number;
                    q?: string | null;
                    status?: string | null;
                    project_id?: string | null;
                    vehicle_id?: string | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GateOutputPageResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/grns/{grn_id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grn_id: string;
            };
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    grn_id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GrnDetailResponse"];
                    };
                };
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    grn_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["GrnUpdate"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GrnDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/grns/{grn_id}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grn_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Takes the accepted goods into stock. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    grn_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SubmitInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GrnDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/grns/{grn_id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grn_id: string;
            };
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Takes the goods out of stock again. Refused once they were used. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    grn_id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CancelInput"];
                };
            };
            responses: {
                /** @description OK */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GrnDetailResponse"];
                    };
                };
                422: components["responses"]["UNPROCESSABLE_CONTENT"];
                default: components["responses"]["DEFAULT_ERROR"];
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ErrorBody: {
            code: string;
            message: string;
            fields?: {
                [key: string]: unknown;
            } | null;
            correlation_id: string;
        };
        ErrorResponse: {
            error: components["schemas"]["ErrorBody"];
        };
        PaginationMetadata: {
            /** @description Total number of items. */
            total?: number;
            /** @description Total number of pages. */
            total_pages?: number;
            /** @description First available page number. */
            first_page?: number;
            /** @description Last available page number. */
            last_page?: number;
            /** @description Current page number. */
            page?: number;
            /** @description Previous page number. */
            previous_page?: number;
            /** @description Next page number. */
            next_page?: number;
        };
        Health: {
            status: string;
        };
        HealthSchemaResponse: {
            data: components["schemas"]["Health"];
        };
        DocumentProject: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
        };
        Person: {
            /** Format: uuid */
            id?: string;
            full_name?: string;
        };
        DocumentOutput: {
            /** Format: uuid */
            id?: string;
            doc_type?: string;
            readonly doc_type_label?: string;
            doc_number?: string;
            title?: string;
            module?: string;
            project?: components["schemas"]["DocumentProject"];
            /** Format: uuid */
            department_id?: string;
            status?: string;
            current_revision?: number;
            amount?: string;
            currency?: string;
            created_by?: components["schemas"]["Person"];
            /** Format: date-time */
            created_at?: string;
            /** Format: date-time */
            updated_at?: string;
            row_version?: number;
        };
        PageMeta: {
            page?: number;
            page_size?: number;
            total?: number;
        };
        DocumentOutputPageResponse: {
            data: components["schemas"]["DocumentOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        DocumentTypeOutput: {
            code?: string;
            label?: string;
            module?: string;
            needs_approval?: boolean;
        };
        DocumentTypeOutputListResponse: {
            data: components["schemas"]["DocumentTypeOutput"][];
        };
        DocumentDetail: {
            /** Format: uuid */
            id?: string;
            doc_type?: string;
            readonly doc_type_label?: string;
            doc_number?: string;
            title?: string;
            module?: string;
            project?: components["schemas"]["DocumentProject"];
            /** Format: uuid */
            department_id?: string;
            status?: string;
            current_revision?: number;
            amount?: string;
            currency?: string;
            created_by?: components["schemas"]["Person"];
            /** Format: date-time */
            created_at?: string;
            /** Format: date-time */
            updated_at?: string;
            row_version?: number;
            /** @description Show exactly these buttons */
            readonly available_actions?: string[];
        };
        DocumentDetailResponse: {
            data: components["schemas"]["DocumentDetail"];
        };
        TimelineEntry: {
            id?: number;
            /** Format: date-time */
            occurred_at?: string;
            event_type?: string;
            readonly label?: string;
            actor?: (Record<string, never> | null) | components["schemas"]["Person"];
            revision_no?: number;
            remarks?: string;
            details?: {
                [key: string]: unknown;
            };
        };
        TimelineEntryPageResponse: {
            data: components["schemas"]["TimelineEntry"][];
            meta: components["schemas"]["PageMeta"];
        };
        EventOutput: {
            id?: number;
            /** Format: date-time */
            occurred_at?: string;
            event_type?: string;
            readonly label?: string;
            actor?: (Record<string, never> | null) | components["schemas"]["Person"];
            revision_no?: number;
            remarks?: string;
            details?: {
                [key: string]: unknown;
            };
            /** Format: uuid */
            document_id?: string;
            doc_type?: string;
            /** Format: uuid */
            company_id?: string;
            /** Format: uuid */
            project_id?: string;
            previous_status?: string;
            new_status?: string;
            /** Format: uuid */
            correlation_id?: string;
        };
        EventOutputPageResponse: {
            data: components["schemas"]["EventOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        RevisionOutput: {
            revision_no?: number;
            /** Format: date-time */
            created_at?: string;
            created_by?: components["schemas"]["Person"];
            readonly change_count?: number;
        };
        RevisionOutputPageResponse: {
            data: components["schemas"]["RevisionOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        ChangeOutput: {
            path?: string;
            before?: unknown;
            after?: unknown;
        };
        RevisionDetail: {
            revision_no?: number;
            /** Format: date-time */
            created_at?: string;
            created_by?: components["schemas"]["Person"];
            readonly change_count?: number;
            snapshot?: {
                [key: string]: unknown;
            };
            changes?: components["schemas"]["ChangeOutput"][];
        };
        RevisionDetailResponse: {
            data: components["schemas"]["RevisionDetail"];
        };
        AttachmentOutput: {
            /** Format: uuid */
            id?: string;
            file_name?: string;
            content_type?: string;
            size?: number;
            revision_no?: number;
            uploaded_by?: components["schemas"]["Person"];
            /** Format: date-time */
            created_at?: string;
        };
        AttachmentOutputListResponse: {
            data: components["schemas"]["AttachmentOutput"][];
        };
        AttachmentInput: {
            /** Format: binary */
            file: string;
        };
        AttachmentOutputResponse: {
            data: components["schemas"]["AttachmentOutput"];
        };
        Done: {
            ok?: boolean;
        };
        DoneResponse: {
            data: components["schemas"]["Done"];
        };
        ApprovalDocument: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            company_id?: string;
            doc_type?: string;
            readonly doc_type_label?: string;
            doc_number?: string;
            title?: string;
            project?: components["schemas"]["DocumentProject"];
            amount?: string;
            currency?: string;
            status?: string;
            current_revision?: number;
            created_by?: components["schemas"]["Person"];
        };
        TaskOutput: {
            /** Format: uuid */
            id?: string;
            level_no?: number;
            status?: string;
            assignee?: components["schemas"]["Person"];
            on_behalf_of?: (Record<string, never> | null) | components["schemas"]["Person"];
            remarks?: string;
            question?: string;
            answer?: string;
            /** Format: date-time */
            assigned_at?: string;
            /** Format: date-time */
            due_at?: string;
            /** Format: date-time */
            acted_at?: string;
            /** Format: uuid */
            instance_id?: string;
            document?: components["schemas"]["ApprovalDocument"];
            requester?: components["schemas"]["Person"];
            cycle_no?: number;
            readonly level_name?: string;
            readonly level_count?: number;
            readonly remarks_required?: boolean;
            /** @description Show exactly these buttons */
            readonly available_actions?: string[];
        };
        TaskOutputPageResponse: {
            data: components["schemas"]["TaskOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        TaskOutputResponse: {
            data: components["schemas"]["TaskOutput"];
        };
        Colleague: {
            /** Format: uuid */
            id?: string;
            full_name?: string;
            job_title?: string;
            department_name?: string;
        };
        ColleagueListResponse: {
            data: components["schemas"]["Colleague"][];
        };
        DecisionInput: {
            /** @description The document's current_revision that the user has read */
            revision_no: number;
            /** @default null */
            remarks?: string | null;
        };
        DecisionWithReason: {
            /** @description The document's current_revision that the user has read */
            revision_no: number;
            remarks: string;
        };
        ReplyInput: {
            remarks: string;
        };
        DelegateInput: {
            /** @description The document's current_revision that the user has read */
            revision_no: number;
            remarks: string;
            /** Format: uuid */
            user_id: string;
        };
        Problem: {
            level_no?: number | null;
            reason?: string;
        };
        TaskSummary: {
            /** Format: uuid */
            id?: string;
            level_no?: number;
            status?: string;
            assignee?: components["schemas"]["Person"];
            on_behalf_of?: (Record<string, never> | null) | components["schemas"]["Person"];
            remarks?: string;
            question?: string;
            answer?: string;
            /** Format: date-time */
            assigned_at?: string;
            /** Format: date-time */
            due_at?: string;
            /** Format: date-time */
            acted_at?: string;
        };
        CycleLevel: {
            level_no?: number;
            name?: string;
            completion?: string;
            min_approvals?: number;
            status?: string;
            /** Format: date-time */
            started_at?: string;
            /** Format: date-time */
            finished_at?: string;
            tasks?: components["schemas"]["TaskSummary"][];
        };
        HistoryEntry: {
            id?: number;
            level_no?: number;
            action?: string;
            actor?: components["schemas"]["Person"];
            on_behalf_of?: (Record<string, never> | null) | components["schemas"]["Person"];
            remarks?: string;
            details?: {
                [key: string]: unknown;
            };
            /** Format: date-time */
            acted_at?: string;
        };
        CycleOutput: {
            /** Format: uuid */
            instance_id?: string;
            cycle_no?: number;
            revision_no?: number;
            status?: string;
            current_level?: number;
            workflow_name?: string;
            workflow_version?: number;
            requester?: components["schemas"]["Person"];
            problems?: components["schemas"]["Problem"][];
            /** Format: date-time */
            started_at?: string;
            /** Format: date-time */
            finished_at?: string;
            levels?: components["schemas"]["CycleLevel"][];
            entries?: components["schemas"]["HistoryEntry"][];
        };
        CycleOutputListResponse: {
            data: components["schemas"]["CycleOutput"][];
        };
        InstanceOutput: {
            /** Format: uuid */
            id?: string;
            document?: components["schemas"]["ApprovalDocument"];
            requester?: components["schemas"]["Person"];
            cycle_no?: number;
            revision_no?: number;
            status?: string;
            current_level?: number;
            problems?: components["schemas"]["Problem"][];
            /** Format: date-time */
            started_at?: string;
            /** Format: date-time */
            finished_at?: string;
            /** @description Open tasks, whose approver can be replaced */
            waiting_for?: components["schemas"]["TaskSummary"][];
        };
        InstanceOutputPageResponse: {
            data: components["schemas"]["InstanceOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        RetryInput: {
            /**
             * Format: uuid
             * @description Stands in where no approver was found, if the approval had begun
             * @default null
             */
            user_id?: string | null;
            /** @default null */
            remarks?: string | null;
        };
        InstanceOutputResponse: {
            data: components["schemas"]["InstanceOutput"];
        };
        ReassignInput: {
            remarks: string;
            /** Format: uuid */
            user_id: string;
        };
        RoleName: {
            /** Format: uuid */
            id?: string;
            name?: string;
        };
        RoleNamePageResponse: {
            data: components["schemas"]["RoleName"][];
            meta: components["schemas"]["PageMeta"];
        };
        WorkflowOutput: {
            /** Format: uuid */
            id?: string;
            /**
             * Format: uuid
             * @description The same for all versions
             */
            family_id?: string;
            version?: number;
            name?: string;
            doc_type?: string;
            /** Format: uuid */
            project_id?: string;
            /** Format: uuid */
            department_id?: string;
            status?: string;
            /** Format: date */
            effective_from?: string;
            /** Format: date */
            effective_to?: string;
            minor_change_policy?: string;
            /** Format: date-time */
            activated_at?: string;
            /** Format: date-time */
            updated_at?: string;
            row_version?: number;
        };
        WorkflowOutputPageResponse: {
            data: components["schemas"]["WorkflowOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        ApproverInput: {
            /** @enum {string} */
            type: "ROLE_IN_PROJECT" | "ROLE_IN_COMPANY" | "USER" | "DEPARTMENT_HEAD" | "REPORTING_MANAGER";
            /**
             * Format: uuid
             * @default null
             */
            role_id?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            user_id?: string | null;
            /**
             * @description ANY: one of the people who fit is enough. EVERY: all must approve.
             * @default ANY
             * @enum {string}
             */
            holder_rule?: "ANY" | "EVERY";
        };
        LevelInput: {
            /** @default null */
            name?: string | null;
            /**
             * @default ALL
             * @enum {string}
             */
            completion?: "ALL" | "ANY" | "MIN_N";
            /** @default null */
            min_approvals?: number | null;
            /** @default false */
            remarks_required?: boolean;
            /** @default true */
            allow_delegation?: boolean;
            /** @default null */
            sla_hours?: number | null;
            approvers: components["schemas"]["ApproverInput"][];
        };
        RuleInput: {
            min_amount: string;
            /** @default null */
            max_amount?: string | null;
            levels: components["schemas"]["LevelInput"][];
        };
        WorkflowCreate: {
            name: string;
            /**
             * Format: uuid
             * @default null
             */
            project_id?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            department_id?: string | null;
            /**
             * Format: date
             * @default null
             */
            effective_from?: string | null;
            /**
             * Format: date
             * @default null
             */
            effective_to?: string | null;
            /**
             * @description After a return with only minor changes: approve everything again, or keep the levels already approved.
             * @default RESTART
             * @enum {string}
             */
            minor_change_policy?: "RESTART" | "CARRY_FORWARD";
            rules: components["schemas"]["RuleInput"][];
            doc_type: string;
        };
        ApproverOutput: {
            type?: string;
            /** Format: uuid */
            role_id?: string;
            role_name?: string;
            /** Format: uuid */
            user_id?: string;
            user_name?: string;
            holder_rule?: string;
        };
        LevelOutput: {
            level_no?: number;
            name?: string;
            completion?: string;
            min_approvals?: number;
            remarks_required?: boolean;
            allow_delegation?: boolean;
            sla_hours?: number;
            approvers?: components["schemas"]["ApproverOutput"][];
        };
        RuleOutput: {
            min_amount?: string;
            max_amount?: string;
            levels?: components["schemas"]["LevelOutput"][];
        };
        WorkflowDetail: {
            /** Format: uuid */
            id?: string;
            /**
             * Format: uuid
             * @description The same for all versions
             */
            family_id?: string;
            version?: number;
            name?: string;
            doc_type?: string;
            /** Format: uuid */
            project_id?: string;
            /** Format: uuid */
            department_id?: string;
            status?: string;
            /** Format: date */
            effective_from?: string;
            /** Format: date */
            effective_to?: string;
            minor_change_policy?: string;
            /** Format: date-time */
            activated_at?: string;
            /** Format: date-time */
            updated_at?: string;
            row_version?: number;
            rules?: components["schemas"]["RuleOutput"][];
        };
        WorkflowDetailResponse: {
            data: components["schemas"]["WorkflowDetail"];
        };
        WorkflowUpdate: {
            row_version: number;
            name: string;
            /**
             * Format: uuid
             * @default null
             */
            project_id?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            department_id?: string | null;
            /**
             * Format: date
             * @default null
             */
            effective_from?: string | null;
            /**
             * Format: date
             * @default null
             */
            effective_to?: string | null;
            /**
             * @description After a return with only minor changes: approve everything again, or keep the levels already approved.
             * @default RESTART
             * @enum {string}
             */
            minor_change_policy?: "RESTART" | "CARRY_FORWARD";
            rules: components["schemas"]["RuleInput"][];
        };
        RowVersion: {
            row_version: number;
        };
        PreviewInput: {
            /** Format: uuid */
            project_id: string;
            /**
             * Format: uuid
             * @default null
             */
            department_id?: string | null;
            amount: string;
            /**
             * Format: uuid
             * @default null
             */
            requester_user_id?: string | null;
        };
        PreviewApprover: {
            /** Format: uuid */
            id?: string;
            full_name?: string;
            on_behalf_of?: (Record<string, never> | null) | components["schemas"]["Person"];
        };
        PreviewLevel: {
            level_no?: number;
            name?: string;
            completion?: string;
            min_approvals?: number;
            approvers?: components["schemas"]["PreviewApprover"][];
            /** @description Why this level could not be approved */
            problem?: string;
        };
        PreviewOutput: {
            min_amount?: string;
            max_amount?: string;
            levels?: components["schemas"]["PreviewLevel"][];
        };
        PreviewOutputResponse: {
            data: components["schemas"]["PreviewOutput"];
        };
        ColleaguePageResponse: {
            data: components["schemas"]["Colleague"][];
            meta: components["schemas"]["PageMeta"];
        };
        DelegationOutput: {
            /** Format: uuid */
            id?: string;
            delegator?: components["schemas"]["Person"];
            delegate?: components["schemas"]["Person"];
            doc_type?: string;
            /** Format: uuid */
            project_id?: string;
            /** Format: date */
            starts_on?: string;
            /** Format: date */
            ends_on?: string;
            reason?: string;
            /** Format: date-time */
            ended_at?: string;
        };
        DelegationOutputPageResponse: {
            data: components["schemas"]["DelegationOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        DelegationInput: {
            /** Format: uuid */
            delegate_user_id: string;
            /** @default null */
            doc_type?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            project_id?: string | null;
            /** Format: date */
            starts_on: string;
            /** Format: date */
            ends_on: string;
            /** @default null */
            reason?: string | null;
        };
        DelegationOutputResponse: {
            data: components["schemas"]["DelegationOutput"];
        };
        LoginInput: {
            /** Format: email */
            email: string;
            password: string;
            /**
             * @default web
             * @enum {string}
             */
            client?: "web" | "mobile";
        };
        TokensOutput: {
            access_token?: string;
            /** @description Seconds */
            expires_in?: number;
            /** @description Mobile only */
            refresh_token?: string;
        };
        TokensOutputResponse: {
            data: components["schemas"]["TokensOutput"];
        };
        RefreshInput: {
            /**
             * @description Mobile only. The web app sends its cookie instead.
             * @default null
             */
            refresh_token?: string | null;
        };
        ForgotPasswordInput: {
            /** Format: email */
            email: string;
        };
        ResetPasswordInput: {
            token: string;
            password: string;
        };
        ChangePasswordInput: {
            current_password: string;
            new_password: string;
        };
        MyProject: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
        };
        MyCompany: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            is_company_admin?: boolean;
            projects?: components["schemas"]["MyProject"][];
        };
        MeOutput: {
            /** Format: uuid */
            id?: string;
            email?: string;
            full_name?: string;
            phone?: string;
            is_super_admin?: boolean;
            companies?: components["schemas"]["MyCompany"][];
        };
        MeOutputResponse: {
            data: components["schemas"]["MeOutput"];
        };
        SessionOutput: {
            /** Format: uuid */
            id?: string;
            client?: string;
            ip_address?: string;
            user_agent?: string;
            /** Format: date-time */
            created_at?: string;
            /** Format: date-time */
            refreshed_at?: string;
            is_current?: boolean;
        };
        SessionOutputListResponse: {
            data: components["schemas"]["SessionOutput"][];
        };
        UserOutput: {
            /** Format: uuid */
            id?: string;
            email?: string;
            full_name?: string;
            phone?: string;
            readonly is_locked?: boolean;
            job_title?: string;
            /** Format: uuid */
            department_id?: string;
            department_name?: string;
            /** Format: uuid */
            reports_to_user_id?: string;
            reports_to_name?: string;
            is_company_admin?: boolean;
            is_active?: boolean;
            /** Format: date-time */
            created_at?: string;
            row_version?: number;
        };
        UserOutputPageResponse: {
            data: components["schemas"]["UserOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        UserCreate: {
            /** @default null */
            phone?: string | null;
            /** @default null */
            job_title?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            department_id?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            reports_to_user_id?: string | null;
            /** Format: email */
            email: string;
            full_name: string;
        };
        PasswordLink: {
            url?: string;
            /** Format: date-time */
            expires_at?: string;
        };
        UserCreated: {
            user?: components["schemas"]["UserOutput"];
            /** @description Shown once. Null when the account already has a password. */
            password_link?: components["schemas"]["PasswordLink"] | (Record<string, never> | null);
        };
        UserCreatedResponse: {
            data: components["schemas"]["UserCreated"];
        };
        UserOutputResponse: {
            data: components["schemas"]["UserOutput"];
        };
        UserUpdate: {
            /** @default null */
            phone?: string | null;
            /** @default null */
            job_title?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            department_id?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            reports_to_user_id?: string | null;
            full_name: string;
            row_version: number;
        };
        PasswordLinkResponse: {
            data: components["schemas"]["PasswordLink"];
        };
        AssignmentOutput: {
            /** Format: uuid */
            role_id: string;
            /**
             * Format: uuid
             * @description Null gives the role in the whole company
             * @default null
             */
            project_id?: string | null;
            role_name?: string;
        };
        AssignmentsOutput: {
            assignments?: components["schemas"]["AssignmentOutput"][];
            row_version?: number;
        };
        AssignmentsOutputResponse: {
            data: components["schemas"]["AssignmentsOutput"];
        };
        AssignmentInput: {
            /** Format: uuid */
            role_id: string;
            /**
             * Format: uuid
             * @description Null gives the role in the whole company
             * @default null
             */
            project_id?: string | null;
        };
        AssignmentsInput: {
            assignments: components["schemas"]["AssignmentInput"][];
            row_version: number;
        };
        CompanyOutput: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            gstin?: string;
            pan?: string;
            address?: string;
            email?: string;
            phone?: string;
            is_active?: boolean;
            /** Format: date-time */
            created_at?: string;
            row_version?: number;
        };
        CompanyOutputPageResponse: {
            data: components["schemas"]["CompanyOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        CompanyCreate: {
            name: string;
            /** @default null */
            gstin?: string | null;
            /** @default null */
            pan?: string | null;
            /** @default null */
            address?: string | null;
            /**
             * Format: email
             * @default null
             */
            email?: string | null;
            /** @default null */
            phone?: string | null;
            code: string;
        };
        CompanyOutputResponse: {
            data: components["schemas"]["CompanyOutput"];
        };
        CompanyUpdate: {
            name: string;
            /** @default null */
            gstin?: string | null;
            /** @default null */
            pan?: string | null;
            /** @default null */
            address?: string | null;
            /**
             * Format: email
             * @default null
             */
            email?: string | null;
            /** @default null */
            phone?: string | null;
            row_version: number;
        };
        CompanySettings: {
            currency: string;
            timezone: string;
            financial_year_start_month: number;
            /** @description Must contain {TYPE}, {PROJECT}, {FY} and {SEQ}, with separators */
            document_number_format?: string;
            row_version: number;
        };
        CompanySettingsResponse: {
            data: components["schemas"]["CompanySettings"];
        };
        UserOutputListResponse: {
            data: components["schemas"]["UserOutput"][];
        };
        AdminCreate: {
            /** Format: email */
            email: string;
            /**
             * @description Needed for a new account
             * @default null
             */
            full_name?: string | null;
            /** @default null */
            phone?: string | null;
        };
        ProjectOutput: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            company_id?: string;
            code?: string;
            name?: string;
            description?: string;
            location?: string;
            /** Format: date */
            start_date?: string;
            /** Format: date */
            end_date?: string;
            is_active?: boolean;
            /** Format: date-time */
            created_at?: string;
            row_version?: number;
        };
        ProjectOutputPageResponse: {
            data: components["schemas"]["ProjectOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        ProjectCreate: {
            name: string;
            /** @default null */
            description?: string | null;
            /** @default null */
            location?: string | null;
            /**
             * Format: date
             * @default null
             */
            start_date?: string | null;
            /**
             * Format: date
             * @default null
             */
            end_date?: string | null;
            code: string;
        };
        ProjectOutputResponse: {
            data: components["schemas"]["ProjectOutput"];
        };
        ProjectUpdate: {
            name: string;
            /** @default null */
            description?: string | null;
            /** @default null */
            location?: string | null;
            /**
             * Format: date
             * @default null
             */
            start_date?: string | null;
            /**
             * Format: date
             * @default null
             */
            end_date?: string | null;
            row_version: number;
        };
        ColleagueOutput: {
            /** Format: uuid */
            id?: string;
            full_name?: string;
            email?: string;
            job_title?: string;
            department_name?: string;
        };
        ColleagueOutputPageResponse: {
            data: components["schemas"]["ColleagueOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        MemberInput: {
            /** Format: uuid */
            user_id: string;
        };
        DepartmentOutput: {
            /** Format: uuid */
            id?: string;
            name?: string;
            /** Format: uuid */
            head_user_id?: string;
            head_name?: string;
            is_active?: boolean;
            /** Format: date-time */
            created_at?: string;
            row_version?: number;
        };
        DepartmentOutputPageResponse: {
            data: components["schemas"]["DepartmentOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        DepartmentCreate: {
            name: string;
            /**
             * Format: uuid
             * @default null
             */
            head_user_id?: string | null;
        };
        DepartmentOutputResponse: {
            data: components["schemas"]["DepartmentOutput"];
        };
        DepartmentUpdate: {
            name: string;
            /**
             * Format: uuid
             * @default null
             */
            head_user_id?: string | null;
            is_active: boolean;
            row_version: number;
        };
        RoleOutput: {
            /** Format: uuid */
            id?: string;
            name?: string;
            description?: string;
            readonly permissions?: string[];
            /** Format: date-time */
            created_at?: string;
            row_version?: number;
        };
        RoleOutputPageResponse: {
            data: components["schemas"]["RoleOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        RoleCreate: {
            name: string;
            /** @default null */
            description?: string | null;
            permissions?: string[];
        };
        RoleOutputResponse: {
            data: components["schemas"]["RoleOutput"];
        };
        RoleUpdate: {
            name: string;
            /** @default null */
            description?: string | null;
            row_version: number;
        };
        RolePermissionsInput: {
            permissions: string[];
            row_version: number;
        };
        PermissionAction: {
            /** @example projects.edit */
            key?: string;
            description?: string;
        };
        PermissionModule: {
            module?: string;
            label?: string;
            /** @description False: only counts when the role is given for the whole company */
            by_project?: boolean;
            permissions?: components["schemas"]["PermissionAction"][];
        };
        PermissionModuleListResponse: {
            data: components["schemas"]["PermissionModule"][];
        };
        ProjectPermissions: {
            /** Format: uuid */
            project_id?: string;
            permissions?: string[];
        };
        MyPermissions: {
            is_super_admin?: boolean;
            is_company_admin?: boolean;
            company?: string[];
            projects?: components["schemas"]["ProjectPermissions"][];
        };
        MyPermissionsResponse: {
            data: components["schemas"]["MyPermissions"];
        };
        CostCentreOutput: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            description?: string;
            /** Format: uuid */
            project_id?: string;
            project_code?: string;
            /** @description Null without the right to view budgets */
            budget?: string;
            is_active?: boolean;
            /** Format: date-time */
            created_at?: string;
            row_version?: number;
        };
        CostCentreOutputPageResponse: {
            data: components["schemas"]["CostCentreOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        CostCentreCreate: {
            name: string;
            /** @default null */
            description?: string | null;
            /** @default null */
            budget?: string | null;
            code: string;
            /**
             * Format: uuid
             * @description Null: every project can use it
             * @default null
             */
            project_id?: string | null;
        };
        CostCentreOutputResponse: {
            data: components["schemas"]["CostCentreOutput"];
        };
        CostCentreUpdate: {
            name: string;
            /** @default null */
            description?: string | null;
            /** @default null */
            budget?: string | null;
            row_version: number;
        };
        ProductOutput: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            /** Format: uuid */
            category_id?: string;
            category_name?: string;
            /** Format: uuid */
            unit_id?: string;
            unit_code?: string;
            description?: string;
            specifications?: string;
            hsn_code?: string;
            gst_rate?: string;
            is_active?: boolean;
            /** Format: date-time */
            created_at?: string;
            row_version?: number;
        };
        ProductOutputPageResponse: {
            data: components["schemas"]["ProductOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        ProductCreate: {
            name: string;
            /** Format: uuid */
            category_id: string;
            /** Format: uuid */
            unit_id: string;
            /** @default null */
            description?: string | null;
            /** @default null */
            specifications?: string | null;
            /** @default null */
            hsn_code?: string | null;
            /** @example 18.00 */
            gst_rate: string;
            code: string;
        };
        ProductOutputResponse: {
            data: components["schemas"]["ProductOutput"];
        };
        ProductUpdate: {
            name: string;
            /** Format: uuid */
            category_id: string;
            /** Format: uuid */
            unit_id: string;
            /** @default null */
            description?: string | null;
            /** @default null */
            specifications?: string | null;
            /** @default null */
            hsn_code?: string | null;
            /** @example 18.00 */
            gst_rate: string;
            row_version: number;
        };
        CategoryOutput: {
            /** Format: uuid */
            id?: string;
            name?: string;
            is_active?: boolean;
            row_version?: number;
        };
        CategoryOutputPageResponse: {
            data: components["schemas"]["CategoryOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        CategoryCreate: {
            name: string;
        };
        CategoryOutputResponse: {
            data: components["schemas"]["CategoryOutput"];
        };
        CategoryUpdate: {
            name: string;
            is_active: boolean;
            row_version: number;
        };
        UnitOutput: {
            /** Format: uuid */
            id?: string;
            name?: string;
            is_active?: boolean;
            row_version?: number;
            code?: string;
        };
        UnitOutputPageResponse: {
            data: components["schemas"]["UnitOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        UnitCreate: {
            /** @example BAG */
            code: string;
            name: string;
        };
        UnitOutputResponse: {
            data: components["schemas"]["UnitOutput"];
        };
        UnitUpdate: {
            name: string;
            is_active: boolean;
            row_version: number;
        };
        SupplierOutput: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            gstin?: string;
            pan?: string;
            state_code?: string;
            address?: string;
            contact_person?: string;
            email?: string;
            phone?: string;
            payment_terms?: string;
            /** @description Null when no bank details were saved */
            readonly bank_account_masked?: string;
            is_active?: boolean;
            /** Format: date-time */
            created_at?: string;
            row_version?: number;
        };
        SupplierOutputPageResponse: {
            data: components["schemas"]["SupplierOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        SupplierCreate: {
            name: string;
            /** @default null */
            gstin?: string | null;
            /** @default null */
            pan?: string | null;
            /**
             * @description Taken from the GSTIN when there is one
             * @default null
             * @example 19
             */
            state_code?: string | null;
            /** @default null */
            address?: string | null;
            /** @default null */
            contact_person?: string | null;
            /**
             * Format: email
             * @default null
             */
            email?: string | null;
            /** @default null */
            phone?: string | null;
            /** @default null */
            payment_terms?: string | null;
            code: string;
        };
        SupplierOutputResponse: {
            data: components["schemas"]["SupplierOutput"];
        };
        SupplierUpdate: {
            name: string;
            /** @default null */
            gstin?: string | null;
            /** @default null */
            pan?: string | null;
            /**
             * @description Taken from the GSTIN when there is one
             * @default null
             * @example 19
             */
            state_code?: string | null;
            /** @default null */
            address?: string | null;
            /** @default null */
            contact_person?: string | null;
            /**
             * Format: email
             * @default null
             */
            email?: string | null;
            /** @default null */
            phone?: string | null;
            /** @default null */
            payment_terms?: string | null;
            row_version: number;
        };
        BankDetailsOutput: {
            account_holder: string;
            bank_name: string;
            /** @default null */
            branch?: string | null;
            ifsc: string;
            account_number: string;
            row_version?: number;
        };
        BankDetailsOutputResponse: {
            data: components["schemas"]["BankDetailsOutput"];
        };
        BankDetailsInput: {
            account_holder: string;
            bank_name: string;
            /** @default null */
            branch?: string | null;
            ifsc: string;
            account_number: string;
            /** @description The supplier's row_version */
            row_version: number;
        };
        CostCentreRef: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
        };
        RequisitionOutput: {
            document?: components["schemas"]["DocumentOutput"];
            /** Format: date */
            requisition_date?: string;
            /** Format: date */
            required_date?: string;
            priority?: string;
            purpose?: string;
            cost_centre?: (Record<string, never> | null) | components["schemas"]["CostCentreRef"];
        };
        RequisitionOutputPageResponse: {
            data: components["schemas"]["RequisitionOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        RequisitionItemInput: {
            /**
             * Format: uuid
             * @description Send it back for an existing line, so that changes are tracked
             * @default null
             */
            id?: string | null;
            /** Format: uuid */
            product_id: string;
            /** @default null */
            description?: string | null;
            /** @default null */
            specification?: string | null;
            quantity: string;
            /**
             * Format: uuid
             * @description Default: the product's unit
             * @default null
             */
            unit_id?: string | null;
            est_unit_price: string;
            /**
             * @description Default: the product's GST rate
             * @default null
             */
            tax_rate?: string | null;
        };
        RequisitionCreate: {
            /**
             * Format: uuid
             * @default null
             */
            department_id?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            cost_centre_id?: string | null;
            /**
             * Format: date
             * @default null
             */
            required_date?: string | null;
            /**
             * @default NORMAL
             * @enum {string}
             */
            priority?: "LOW" | "NORMAL" | "HIGH" | "URGENT";
            /** @default null */
            purpose?: string | null;
            /** @default null */
            remarks?: string | null;
            items?: components["schemas"]["RequisitionItemInput"][];
            /** Format: uuid */
            project_id: string;
        };
        RequisitionItemOutput: {
            /** Format: uuid */
            id?: string;
            line_no?: number;
            /** Format: uuid */
            product_id?: string;
            product_code?: string;
            product_name?: string;
            description?: string;
            specification?: string;
            /** Format: uuid */
            unit_id?: string;
            unit_code?: string;
            quantity?: string;
            est_unit_price?: string;
            tax_rate?: string;
            ordered_quantity?: string;
            /** @description What can still be ordered */
            balance?: string;
            subtotal?: string;
            tax_amount?: string;
            total?: string;
        };
        RequisitionDetail: {
            document?: components["schemas"]["DocumentDetail"];
            /** Format: date */
            requisition_date?: string;
            /** Format: date */
            required_date?: string;
            priority?: string;
            purpose?: string;
            cost_centre?: (Record<string, never> | null) | components["schemas"]["CostCentreRef"];
            remarks?: string;
            subtotal?: string;
            tax_amount?: string;
            total?: string;
            items?: components["schemas"]["RequisitionItemOutput"][];
        };
        RequisitionDetailResponse: {
            data: components["schemas"]["RequisitionDetail"];
        };
        RequisitionUpdate: {
            /**
             * Format: uuid
             * @default null
             */
            department_id?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            cost_centre_id?: string | null;
            /**
             * Format: date
             * @default null
             */
            required_date?: string | null;
            /**
             * @default NORMAL
             * @enum {string}
             */
            priority?: "LOW" | "NORMAL" | "HIGH" | "URGENT";
            /** @default null */
            purpose?: string | null;
            /** @default null */
            remarks?: string | null;
            items?: components["schemas"]["RequisitionItemInput"][];
            /** @description The row_version of the document */
            row_version: number;
        };
        SubmitInput: {
            row_version: number;
        };
        CancelInput: {
            row_version: number;
            remarks: string;
        };
        ConvertibleItem: {
            /** Format: uuid */
            id?: string;
            line_no?: number;
            /** Format: uuid */
            product_id?: string;
            product_code?: string;
            product_name?: string;
            description?: string;
            specification?: string;
            /** Format: uuid */
            unit_id?: string;
            unit_code?: string;
            quantity?: string;
            est_unit_price?: string;
            tax_rate?: string;
            ordered_quantity?: string;
            /** @description What can still be ordered */
            balance?: string;
        };
        ConvertibleItemListResponse: {
            data: components["schemas"]["ConvertibleItem"][];
        };
        SupplierRef: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            gstin?: string;
        };
        OrderOutput: {
            document?: components["schemas"]["DocumentOutput"];
            supplier?: components["schemas"]["SupplierRef"];
            /** Format: date */
            order_date?: string;
            /** Format: date */
            expected_delivery?: string;
            /** @description The revision the supplier has. See /api/documents/{id}/revisions/{no} */
            issued_revision_no?: number;
            /** Format: date-time */
            issued_at?: string;
        };
        OrderOutputPageResponse: {
            data: components["schemas"]["OrderOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        OrderItemInput: {
            /** Format: uuid */
            requisition_item_id: string;
            /** @default null */
            description?: string | null;
            /** @default null */
            specification?: string | null;
            /** @description 0 is only for taking a line out of an order that was already issued */
            quantity: string;
            unit_price: string;
            /**
             * @description Amount for the whole line
             * @default 0
             */
            discount?: string;
            /**
             * @description Default: the rate on the requisition
             * @default null
             */
            gst_rate?: string | null;
        };
        OrderCreate: {
            /** Format: uuid */
            supplier_id: string;
            /**
             * @description GST state code. Default: the company's own state
             * @default null
             */
            place_of_supply?: string | null;
            /** @default null */
            payment_terms?: string | null;
            /** @default null */
            delivery_terms?: string | null;
            /** @default null */
            delivery_address?: string | null;
            /**
             * Format: date
             * @default null
             */
            expected_delivery?: string | null;
            /** @default null */
            remarks?: string | null;
            items: components["schemas"]["OrderItemInput"][];
        };
        OrderItemOutput: {
            /** Format: uuid */
            id?: string;
            line_no?: number;
            /** Format: uuid */
            product_id?: string;
            product_code?: string;
            product_name?: string;
            description?: string;
            specification?: string;
            /** Format: uuid */
            unit_id?: string;
            unit_code?: string;
            quantity?: string;
            /** Format: uuid */
            requisition_item_id?: string;
            /** Format: uuid */
            requisition_id?: string;
            requisition_number?: string;
            issued_quantity?: string;
            /** @description Accepted on goods receipt notes */
            received_quantity?: string;
            /** @description The most this line can be: approved, less what other orders hold */
            available_quantity?: string;
            unit_price?: string;
            discount?: string;
            gst_rate?: string;
            taxable?: string;
            cgst?: string;
            sgst?: string;
            igst?: string;
            total?: string;
        };
        OrderDetail: {
            document?: components["schemas"]["DocumentDetail"];
            supplier?: components["schemas"]["SupplierRef"];
            /** Format: date */
            order_date?: string;
            /** Format: date */
            expected_delivery?: string;
            /** @description The revision the supplier has. See /api/documents/{id}/revisions/{no} */
            issued_revision_no?: number;
            /** Format: date-time */
            issued_at?: string;
            supplier_state?: string;
            place_of_supply?: string;
            payment_terms?: string;
            delivery_terms?: string;
            delivery_address?: string;
            remarks?: string;
            taxable?: string;
            cgst?: string;
            sgst?: string;
            igst?: string;
            total?: string;
            items?: components["schemas"]["OrderItemOutput"][];
        };
        OrderDetailResponse: {
            data: components["schemas"]["OrderDetail"];
        };
        SupplierChoice: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            gstin?: string;
            state_code?: string;
            payment_terms?: string;
        };
        SupplierChoicePageResponse: {
            data: components["schemas"]["SupplierChoice"][];
            meta: components["schemas"]["PageMeta"];
        };
        OrderUpdate: {
            /** Format: uuid */
            supplier_id: string;
            /**
             * @description GST state code. Default: the company's own state
             * @default null
             */
            place_of_supply?: string | null;
            /** @default null */
            payment_terms?: string | null;
            /** @default null */
            delivery_terms?: string | null;
            /** @default null */
            delivery_address?: string | null;
            /**
             * Format: date
             * @default null
             */
            expected_delivery?: string | null;
            /** @default null */
            remarks?: string | null;
            items: components["schemas"]["OrderItemInput"][];
            /** @description The row_version of the document */
            row_version: number;
        };
        ReviseInput: {
            row_version: number;
            remarks: string;
        };
        StatusTotal: {
            status?: string;
            count?: number;
            amount?: string;
        };
        DashboardOutput: {
            currency?: string;
            requisitions?: components["schemas"]["StatusTotal"][];
            purchase_orders?: components["schemas"]["StatusTotal"][];
            requisitions_to_order?: number;
            orders_to_issue?: number;
        };
        DashboardOutputResponse: {
            data: components["schemas"]["DashboardOutput"];
        };
        TracedDocument: {
            /** Format: uuid */
            id?: string;
            doc_type?: string;
            doc_number?: string;
            status?: string;
            amount?: string;
            currency?: string;
            project?: components["schemas"]["DocumentProject"];
        };
        TracedOrder: {
            /** @description Null when the user may not see this order */
            document?: components["schemas"]["TracedDocument"] | (Record<string, never> | null);
            held_quantity?: string;
            order_quantity?: string;
            /** @description The order was cancelled or rejected */
            released?: boolean;
        };
        TracedItem: {
            /** Format: uuid */
            id?: string;
            product_code?: string;
            product_name?: string;
            unit_code?: string;
            quantity?: string;
            ordered_quantity?: string;
            balance?: string;
            orders?: components["schemas"]["TracedOrder"][];
        };
        TracedRequisition: {
            document?: components["schemas"]["TracedDocument"];
            items?: components["schemas"]["TracedItem"][];
        };
        TracedRequisitionListResponse: {
            data: components["schemas"]["TracedRequisition"][];
        };
        CustomerOutput: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            address?: string;
            gstin?: string;
            state_code?: string;
            contact_person?: string;
            email?: string;
            phone?: string;
            is_active?: boolean;
            /** Format: date-time */
            created_at?: string;
            row_version?: number;
        };
        CustomerOutputPageResponse: {
            data: components["schemas"]["CustomerOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        CustomerCreate: {
            name: string;
            /** @default null */
            gstin?: string | null;
            /**
             * @description Taken from the GSTIN when there is one
             * @default null
             */
            state_code?: string | null;
            /** @default null */
            address?: string | null;
            /** @default null */
            contact_person?: string | null;
            /**
             * Format: email
             * @default null
             */
            email?: string | null;
            /** @default null */
            phone?: string | null;
            code: string;
        };
        CustomerOutputResponse: {
            data: components["schemas"]["CustomerOutput"];
        };
        CustomerUpdate: {
            name: string;
            /** @default null */
            gstin?: string | null;
            /**
             * @description Taken from the GSTIN when there is one
             * @default null
             */
            state_code?: string | null;
            /** @default null */
            address?: string | null;
            /** @default null */
            contact_person?: string | null;
            /**
             * Format: email
             * @default null
             */
            email?: string | null;
            /** @default null */
            phone?: string | null;
            row_version: number;
        };
        TransporterRef: {
            /** Format: uuid */
            id?: string;
            name?: string;
        };
        VehicleOutput: {
            /** Format: uuid */
            id?: string;
            number?: string;
            kind?: string;
            transporter?: (Record<string, never> | null) | components["schemas"]["TransporterRef"];
            capacity_kg?: string;
            tare_kg?: string;
            is_active?: boolean;
            row_version?: number;
        };
        VehicleOutputPageResponse: {
            data: components["schemas"]["VehicleOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        VehicleInput: {
            number: string;
            /** @default null */
            kind?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            transporter_id?: string | null;
            /** @default null */
            capacity_kg?: string | null;
            /**
             * @description Weight of the empty truck
             * @default null
             */
            tare_kg?: string | null;
            /** @default true */
            is_active?: boolean;
        };
        VehicleOutputResponse: {
            data: components["schemas"]["VehicleOutput"];
        };
        VehicleUpdate: {
            row_version: number;
            number: string;
            /** @default null */
            kind?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            transporter_id?: string | null;
            /** @default null */
            capacity_kg?: string | null;
            /**
             * @description Weight of the empty truck
             * @default null
             */
            tare_kg?: string | null;
            /** @default true */
            is_active?: boolean;
        };
        DriverOutput: {
            /** Format: uuid */
            id?: string;
            name?: string;
            readonly phone?: string;
            readonly licence_no?: string;
            is_active?: boolean;
            row_version?: number;
        };
        DriverOutputPageResponse: {
            data: components["schemas"]["DriverOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        DriverInput: {
            name: string;
            /** @default null */
            phone?: string | null;
            /** @default null */
            licence_no?: string | null;
            /** @default true */
            is_active?: boolean;
        };
        DriverOutputResponse: {
            data: components["schemas"]["DriverOutput"];
        };
        DriverUpdate: {
            row_version: number;
            name: string;
            /** @default null */
            phone?: string | null;
            /** @default null */
            licence_no?: string | null;
            /** @default true */
            is_active?: boolean;
        };
        TransporterOutput: {
            /** Format: uuid */
            id?: string;
            name?: string;
            phone?: string;
            gstin?: string;
            is_active?: boolean;
            row_version?: number;
        };
        TransporterOutputPageResponse: {
            data: components["schemas"]["TransporterOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        TransporterInput: {
            name: string;
            /** @default null */
            phone?: string | null;
            /** @default null */
            gstin?: string | null;
            /** @default true */
            is_active?: boolean;
        };
        TransporterOutputResponse: {
            data: components["schemas"]["TransporterOutput"];
        };
        TransporterUpdate: {
            row_version: number;
            name: string;
            /** @default null */
            phone?: string | null;
            /** @default null */
            gstin?: string | null;
            /** @default true */
            is_active?: boolean;
        };
        LocationOutput: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            project?: components["schemas"]["DocumentProject"];
            address?: string;
            is_active?: boolean;
            row_version?: number;
        };
        LocationOutputPageResponse: {
            data: components["schemas"]["LocationOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        LocationCreate: {
            code: string;
            name: string;
            /** @default null */
            address?: string | null;
            /** Format: uuid */
            project_id: string;
        };
        LocationOutputResponse: {
            data: components["schemas"]["LocationOutput"];
        };
        LocationUpdate: {
            name: string;
            /** @default null */
            address?: string | null;
            /** @default true */
            is_active?: boolean;
            row_version: number;
        };
        LocationRef: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            project?: components["schemas"]["DocumentProject"];
        };
        BalanceOutput: {
            location?: components["schemas"]["LocationRef"];
            /** Format: uuid */
            product_id?: string;
            product_code?: string;
            product_name?: string;
            /** Format: uuid */
            unit_id?: string;
            unit_code?: string;
            quantity?: string;
        };
        BalanceOutputPageResponse: {
            data: components["schemas"]["BalanceOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        MovementOutput: {
            location?: components["schemas"]["LocationRef"];
            /** Format: uuid */
            product_id?: string;
            product_code?: string;
            product_name?: string;
            /** Format: uuid */
            unit_id?: string;
            unit_code?: string;
            quantity?: string;
            id?: number;
            weight_kg?: string;
            balance_after?: string;
            is_reversal?: boolean;
            /** Format: date-time */
            moved_at?: string;
            /** Format: uuid */
            document_id?: string;
            document_number?: string;
            doc_type?: string;
            module?: string;
        };
        MovementOutputPageResponse: {
            data: components["schemas"]["MovementOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        VoucherOutput: {
            document?: components["schemas"]["DocumentOutput"];
            /** Format: date */
            voucher_date?: string;
            location?: components["schemas"]["LocationRef"];
            issued_to?: string;
            purpose?: string;
        };
        VoucherOutputPageResponse: {
            data: components["schemas"]["VoucherOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        AdjustmentLine: {
            /** Format: uuid */
            product_id: string;
            /**
             * Format: uuid
             * @description Default: the product's unit
             * @default null
             */
            unit_id?: string | null;
            /** @description Above 0 adds stock, below 0 takes it */
            quantity: string;
            /**
             * @description Default: worked out, if the unit is a weight such as KG or MT
             * @default null
             */
            weight_kg?: string | null;
        };
        AdjustmentFields: {
            /** Format: uuid */
            location_id: string;
            /** @default null */
            remarks?: string | null;
            /** @description The reason, e.g. Opening stock */
            purpose: string;
            items: components["schemas"]["AdjustmentLine"][];
        };
        LineOutput: {
            /** Format: uuid */
            id?: string;
            line_no?: number;
            /** Format: uuid */
            product_id?: string;
            product_code?: string;
            product_name?: string;
            /** Format: uuid */
            unit_id?: string;
            unit_code?: string;
            quantity?: string;
            weight_kg?: string;
        };
        VoucherDetail: {
            document?: components["schemas"]["DocumentDetail"];
            /** Format: date */
            voucher_date?: string;
            location?: components["schemas"]["LocationRef"];
            issued_to?: string;
            purpose?: string;
            remarks?: string;
            items?: components["schemas"]["LineOutput"][];
        };
        VoucherDetailResponse: {
            data: components["schemas"]["VoucherDetail"];
        };
        AdjustmentUpdate: {
            /** Format: uuid */
            location_id: string;
            /** @default null */
            remarks?: string | null;
            /** @description The reason, e.g. Opening stock */
            purpose: string;
            items: components["schemas"]["AdjustmentLine"][];
            row_version: number;
        };
        ProductLineInput: {
            /** Format: uuid */
            product_id: string;
            /**
             * Format: uuid
             * @description Default: the product's unit
             * @default null
             */
            unit_id?: string | null;
            quantity: string;
            /**
             * @description Default: worked out, if the unit is a weight such as KG or MT
             * @default null
             */
            weight_kg?: string | null;
        };
        IssueFields: {
            /** Format: uuid */
            location_id: string;
            /** @default null */
            remarks?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            department_id?: string | null;
            /** @description The person or team that gets the goods */
            issued_to: string;
            /** @default null */
            purpose?: string | null;
            items: components["schemas"]["ProductLineInput"][];
        };
        IssueUpdate: {
            /** Format: uuid */
            location_id: string;
            /** @default null */
            remarks?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            department_id?: string | null;
            /** @description The person or team that gets the goods */
            issued_to: string;
            /** @default null */
            purpose?: string | null;
            items: components["schemas"]["ProductLineInput"][];
            row_version: number;
        };
        VehicleRef: {
            /** Format: uuid */
            id?: string;
            number?: string;
            kind?: string;
        };
        DriverRef: {
            /** Format: uuid */
            id?: string;
            name?: string;
        };
        GateOutput: {
            vehicle?: components["schemas"]["VehicleRef"];
            driver?: (Record<string, never> | null) | components["schemas"]["DriverRef"];
            transporter?: (Record<string, never> | null) | components["schemas"]["TransporterRef"];
            gross_kg?: string;
            tare_kg?: string;
            net_kg?: string;
            document?: components["schemas"]["DocumentOutput"];
            /** Format: date-time */
            arrived_at?: string;
            /** Format: date-time */
            departed_at?: string;
            party?: string;
            challan_no?: string;
            material?: string;
        };
        GateOutputPageResponse: {
            data: components["schemas"]["GateOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        GateCreate: {
            /** Format: uuid */
            vehicle_id: string;
            /**
             * Format: uuid
             * @default null
             */
            driver_id?: string | null;
            /**
             * Format: uuid
             * @description Default: the truck's own
             * @default null
             */
            transporter_id?: string | null;
            /**
             * @description Loaded truck on the weighbridge
             * @default null
             */
            gross_kg?: string | null;
            /**
             * @description Empty truck on the weighbridge
             * @default null
             */
            tare_kg?: string | null;
            /**
             * Format: date-time
             * @description Default: now
             * @default null
             */
            arrived_at?: string | null;
            /** @description Who sent the goods */
            party: string;
            /** @default null */
            challan_no?: string | null;
            /** @default null */
            material?: string | null;
            /** @default null */
            remarks?: string | null;
            /** Format: uuid */
            project_id: string;
        };
        GateDetail: {
            vehicle?: components["schemas"]["VehicleRef"];
            driver?: (Record<string, never> | null) | components["schemas"]["DriverRef"];
            transporter?: (Record<string, never> | null) | components["schemas"]["TransporterRef"];
            gross_kg?: string;
            tare_kg?: string;
            net_kg?: string;
            document?: components["schemas"]["DocumentDetail"];
            /** Format: date-time */
            arrived_at?: string;
            /** Format: date-time */
            departed_at?: string;
            party?: string;
            challan_no?: string;
            material?: string;
            remarks?: string;
        };
        GateDetailResponse: {
            data: components["schemas"]["GateDetail"];
        };
        GateUpdate: {
            /** Format: uuid */
            vehicle_id: string;
            /**
             * Format: uuid
             * @default null
             */
            driver_id?: string | null;
            /**
             * Format: uuid
             * @description Default: the truck's own
             * @default null
             */
            transporter_id?: string | null;
            /**
             * @description Loaded truck on the weighbridge
             * @default null
             */
            gross_kg?: string | null;
            /**
             * @description Empty truck on the weighbridge
             * @default null
             */
            tare_kg?: string | null;
            /**
             * Format: date-time
             * @description Default: now
             * @default null
             */
            arrived_at?: string | null;
            /** @description Who sent the goods */
            party: string;
            /** @default null */
            challan_no?: string | null;
            /** @default null */
            material?: string | null;
            /** @default null */
            remarks?: string | null;
            row_version: number;
        };
        CustomerRef: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
        };
        DispatchOutput: {
            vehicle?: components["schemas"]["VehicleRef"];
            driver?: (Record<string, never> | null) | components["schemas"]["DriverRef"];
            transporter?: (Record<string, never> | null) | components["schemas"]["TransporterRef"];
            gross_kg?: string;
            tare_kg?: string;
            net_kg?: string;
            document?: components["schemas"]["DocumentOutput"];
            kind?: string;
            from_location?: (Record<string, never> | null) | components["schemas"]["LocationRef"];
            to_location?: (Record<string, never> | null) | components["schemas"]["LocationRef"];
            customer?: (Record<string, never> | null) | components["schemas"]["CustomerRef"];
            supplier?: (Record<string, never> | null) | components["schemas"]["SupplierRef"];
            /** @description All lines */
            readonly weight_kg?: string;
            /** Format: date */
            expected_on?: string;
            /** Format: date-time */
            dispatched_at?: string;
            /** Format: date-time */
            delivered_at?: string;
        };
        DispatchOutputPageResponse: {
            data: components["schemas"]["DispatchOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        DispatchLineInput: {
            /**
             * Format: uuid
             * @description Required, except for INBOUND
             * @default null
             */
            product_id?: string | null;
            /**
             * Format: uuid
             * @description Default: the product's unit
             * @default null
             */
            unit_id?: string | null;
            quantity: string;
            /**
             * @description Default: worked out, if the unit is a weight such as KG or MT
             * @default null
             */
            weight_kg?: string | null;
            /**
             * Format: uuid
             * @description INBOUND only: the line of the purchase order
             * @default null
             */
            po_item_id?: string | null;
        };
        DispatchCreate: {
            /** Format: uuid */
            vehicle_id: string;
            /**
             * Format: uuid
             * @default null
             */
            driver_id?: string | null;
            /**
             * Format: uuid
             * @description Default: the truck's own
             * @default null
             */
            transporter_id?: string | null;
            /**
             * @description Loaded truck on the weighbridge
             * @default null
             */
            gross_kg?: string | null;
            /**
             * @description Empty truck on the weighbridge
             * @default null
             */
            tare_kg?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            from_location_id?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            to_location_id?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            customer_id?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            purchase_order_id?: string | null;
            /**
             * @description Default: the customer's address
             * @default null
             */
            delivery_address?: string | null;
            /**
             * Format: date
             * @default null
             */
            expected_on?: string | null;
            /** @default null */
            challan_no?: string | null;
            /** @default null */
            eway_bill_no?: string | null;
            /** @default null */
            lr_no?: string | null;
            /** @default null */
            remarks?: string | null;
            items: components["schemas"]["DispatchLineInput"][];
            /**
             * @description CUSTOMER: from_location_id and customer_id. TRANSFER: from_location_id and to_location_id. INBOUND: to_location_id and purchase_order_id.
             * @enum {string}
             */
            kind: "CUSTOMER" | "TRANSFER" | "INBOUND";
        };
        DispatchItemOutput: {
            /** Format: uuid */
            id?: string;
            line_no?: number;
            /** Format: uuid */
            product_id?: string;
            product_code?: string;
            product_name?: string;
            /** Format: uuid */
            unit_id?: string;
            unit_code?: string;
            quantity?: string;
            weight_kg?: string;
            /** Format: uuid */
            po_item_id?: string;
            received_quantity?: string;
            received_weight_kg?: string;
        };
        DispatchDetail: {
            vehicle?: components["schemas"]["VehicleRef"];
            driver?: (Record<string, never> | null) | components["schemas"]["DriverRef"];
            transporter?: (Record<string, never> | null) | components["schemas"]["TransporterRef"];
            gross_kg?: string;
            tare_kg?: string;
            net_kg?: string;
            document?: components["schemas"]["DocumentDetail"];
            kind?: string;
            from_location?: (Record<string, never> | null) | components["schemas"]["LocationRef"];
            to_location?: (Record<string, never> | null) | components["schemas"]["LocationRef"];
            customer?: (Record<string, never> | null) | components["schemas"]["CustomerRef"];
            supplier?: (Record<string, never> | null) | components["schemas"]["SupplierRef"];
            /** @description All lines */
            readonly weight_kg?: string;
            /** Format: date */
            expected_on?: string;
            /** Format: date-time */
            dispatched_at?: string;
            /** Format: date-time */
            delivered_at?: string;
            /** Format: uuid */
            purchase_order_id?: string;
            purchase_order_number?: string;
            delivery_address?: string;
            challan_no?: string;
            eway_bill_no?: string;
            lr_no?: string;
            remarks?: string;
            received_by?: string;
            items?: components["schemas"]["DispatchItemOutput"][];
        };
        DispatchDetailResponse: {
            data: components["schemas"]["DispatchDetail"];
        };
        CustomerChoice: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            address?: string;
        };
        CustomerChoicePageResponse: {
            data: components["schemas"]["CustomerChoice"][];
            meta: components["schemas"]["PageMeta"];
        };
        ReceivableItem: {
            /** Format: uuid */
            po_item_id?: string;
            /** Format: uuid */
            product_id?: string;
            product_code?: string;
            product_name?: string;
            /** Format: uuid */
            unit_id?: string;
            unit_code?: string;
            ordered?: string;
            received?: string;
            pending?: string;
        };
        ReceivableOrder: {
            /** Format: uuid */
            id?: string;
            doc_number?: string;
            project?: components["schemas"]["DocumentProject"];
            supplier?: components["schemas"]["SupplierRef"];
            /** Format: date */
            expected_delivery?: string;
            items?: components["schemas"]["ReceivableItem"][];
        };
        ReceivableOrderPageResponse: {
            data: components["schemas"]["ReceivableOrder"][];
            meta: components["schemas"]["PageMeta"];
        };
        ReportRow: {
            key?: string;
            label?: string;
            /** @description Only by product */
            unit_code?: string;
            /** @description Only by product */
            quantity?: string;
            trips?: number;
            sent_kg?: string;
            in_transit_kg?: string;
            received_kg?: string;
            /** @description Sent less received, only for trucks that arrived */
            difference_kg?: string;
        };
        ReportOutput: {
            rows?: components["schemas"]["ReportRow"][];
            trips?: number;
            sent_kg?: string;
            in_transit_kg?: string;
            received_kg?: string;
            difference_kg?: string;
        };
        ReportOutputResponse: {
            data: components["schemas"]["ReportOutput"];
        };
        DispatchUpdate: {
            /** Format: uuid */
            vehicle_id: string;
            /**
             * Format: uuid
             * @default null
             */
            driver_id?: string | null;
            /**
             * Format: uuid
             * @description Default: the truck's own
             * @default null
             */
            transporter_id?: string | null;
            /**
             * @description Loaded truck on the weighbridge
             * @default null
             */
            gross_kg?: string | null;
            /**
             * @description Empty truck on the weighbridge
             * @default null
             */
            tare_kg?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            from_location_id?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            to_location_id?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            customer_id?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            purchase_order_id?: string | null;
            /**
             * @description Default: the customer's address
             * @default null
             */
            delivery_address?: string | null;
            /**
             * Format: date
             * @default null
             */
            expected_on?: string | null;
            /** @default null */
            challan_no?: string | null;
            /** @default null */
            eway_bill_no?: string | null;
            /** @default null */
            lr_no?: string | null;
            /** @default null */
            remarks?: string | null;
            items: components["schemas"]["DispatchLineInput"][];
            row_version: number;
        };
        DeliveredLine: {
            /** Format: uuid */
            id: string;
            received_quantity: string;
            received_weight_kg: string;
        };
        DeliverInput: {
            row_version: number;
            received_by: string;
            items: components["schemas"]["DeliveredLine"][];
        };
        GrnOutput: {
            document?: components["schemas"]["DocumentOutput"];
            /** Format: date */
            receipt_date?: string;
            location?: components["schemas"]["LocationRef"];
            /** Format: uuid */
            purchase_order_id?: string;
            purchase_order_number?: string;
            supplier?: (Record<string, never> | null) | components["schemas"]["SupplierRef"];
            /** Format: uuid */
            dispatch_id?: string;
            dispatch_number?: string;
            challan_no?: string;
        };
        GrnOutputPageResponse: {
            data: components["schemas"]["GrnOutput"][];
            meta: components["schemas"]["PageMeta"];
        };
        GrnLineInput: {
            /**
             * Format: uuid
             * @description The line of the dispatch if there is one, else of the purchase order
             */
            source_item_id: string;
            /** @description What arrived */
            quantity: string;
            /**
             * @description Part of it that is refused, and does not enter the stock
             * @default 0
             */
            rejected_quantity?: string;
            /** @default null */
            reject_reason?: string | null;
            /**
             * @description Of what arrived. Default: worked out, if the unit is a weight
             * @default null
             */
            weight_kg?: string | null;
        };
        GrnCreate: {
            /**
             * Format: uuid
             * @default null
             */
            gate_entry_id?: string | null;
            /** @default null */
            challan_no?: string | null;
            /** @default null */
            remarks?: string | null;
            items: components["schemas"]["GrnLineInput"][];
            /**
             * Format: uuid
             * @default null
             */
            dispatch_id?: string | null;
            /**
             * Format: uuid
             * @default null
             */
            purchase_order_id?: string | null;
            /**
             * Format: uuid
             * @description Required with a purchase order. A dispatch already says where to.
             * @default null
             */
            location_id?: string | null;
        };
        GateRef: {
            /** Format: uuid */
            id?: string;
            doc_number?: string;
            vehicle_number?: string;
            net_kg?: string;
        };
        GrnItemOutput: {
            /** Format: uuid */
            id?: string;
            line_no?: number;
            /** Format: uuid */
            product_id?: string;
            product_code?: string;
            product_name?: string;
            /** Format: uuid */
            unit_id?: string;
            unit_code?: string;
            quantity?: string;
            weight_kg?: string;
            /** Format: uuid */
            readonly source_item_id?: string;
            rejected_quantity?: string;
            accepted_quantity?: string;
            reject_reason?: string;
        };
        GrnDetail: {
            document?: components["schemas"]["DocumentDetail"];
            /** Format: date */
            receipt_date?: string;
            location?: components["schemas"]["LocationRef"];
            /** Format: uuid */
            purchase_order_id?: string;
            purchase_order_number?: string;
            supplier?: (Record<string, never> | null) | components["schemas"]["SupplierRef"];
            /** Format: uuid */
            dispatch_id?: string;
            dispatch_number?: string;
            challan_no?: string;
            gate_entry?: (Record<string, never> | null) | components["schemas"]["GateRef"];
            remarks?: string;
            items?: components["schemas"]["GrnItemOutput"][];
        };
        GrnDetailResponse: {
            data: components["schemas"]["GrnDetail"];
        };
        DispatchDetailPageResponse: {
            data: components["schemas"]["DispatchDetail"][];
            meta: components["schemas"]["PageMeta"];
        };
        GrnUpdate: {
            /**
             * Format: uuid
             * @default null
             */
            gate_entry_id?: string | null;
            /** @default null */
            challan_no?: string | null;
            /** @default null */
            remarks?: string | null;
            items: components["schemas"]["GrnLineInput"][];
            row_version: number;
        };
    };
    responses: {
        /** @description Default error response */
        DEFAULT_ERROR: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ErrorResponse"];
            };
        };
        /** @description Unprocessable Content */
        UNPROCESSABLE_CONTENT: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ErrorResponse"];
            };
        };
    };
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;
