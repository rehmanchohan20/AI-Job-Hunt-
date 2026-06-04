BEGIN TRY

BEGIN TRAN;

-- CreateSchema
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = N'dbo') EXEC sp_executesql N'CREATE SCHEMA [dbo];';

-- CreateTable
CREATE TABLE [dbo].[users] (
    [id] NVARCHAR(36) NOT NULL,
    [full_name] NVARCHAR(255) NOT NULL,
    [email] NVARCHAR(320) NOT NULL,
    [password_hash] NVARCHAR(255) NOT NULL,
    [role] NVARCHAR(40) NOT NULL CONSTRAINT [users_role_df] DEFAULT 'USER',
    [phone] NVARCHAR(50),
    [linkedin_url] NVARCHAR(2048),
    [github_url] NVARCHAR(2048),
    [portfolio_url] NVARCHAR(2048),
    [current_location] NVARCHAR(255),
    [current_role] NVARCHAR(255),
    [years_of_experience] FLOAT(53),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [users_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [users_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [users_email_key] UNIQUE NONCLUSTERED ([email])
);

-- CreateTable
CREATE TABLE [dbo].[user_profiles] (
    [id] NVARCHAR(36) NOT NULL,
    [user_id] NVARCHAR(36) NOT NULL,
    [target_roles] NVARCHAR(max) NOT NULL CONSTRAINT [user_profiles_target_roles_df] DEFAULT '[]',
    [target_locations] NVARCHAR(max) NOT NULL CONSTRAINT [user_profiles_target_locations_df] DEFAULT '[]',
    [expected_salary] NVARCHAR(120),
    [current_salary] NVARCHAR(120),
    [notice_period] NVARCHAR(120),
    [visa_status] NVARCHAR(255),
    [requires_sponsorship] BIT NOT NULL CONSTRAINT [user_profiles_requires_sponsorship_df] DEFAULT 0,
    [willing_to_relocate] BIT NOT NULL CONSTRAINT [user_profiles_willing_to_relocate_df] DEFAULT 1,
    [work_authorization] NVARCHAR(max),
    [default_cover_letter_tone] NVARCHAR(80),
    [application_answers_json] NVARCHAR(max),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [user_profiles_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [user_profiles_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [user_profiles_user_id_key] UNIQUE NONCLUSTERED ([user_id])
);

-- CreateTable
CREATE TABLE [dbo].[refresh_tokens] (
    [id] NVARCHAR(36) NOT NULL,
    [user_id] NVARCHAR(36) NOT NULL,
    [token_hash] NVARCHAR(255) NOT NULL,
    [expires_at] DATETIME2 NOT NULL,
    [revoked_at] DATETIME2,
    [replaced_by_id] NVARCHAR(36),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [refresh_tokens_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [refresh_tokens_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[resumes] (
    [id] NVARCHAR(36) NOT NULL,
    [user_id] NVARCHAR(36) NOT NULL,
    [file_name] NVARCHAR(255) NOT NULL,
    [file_url] NVARCHAR(2048) NOT NULL,
    [file_type] NVARCHAR(80) NOT NULL,
    [extracted_text] NVARCHAR(max) NOT NULL,
    [parsed_json] NVARCHAR(max),
    [is_active] BIT NOT NULL CONSTRAINT [resumes_is_active_df] DEFAULT 0,
    [version_name] NVARCHAR(120),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [resumes_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [resumes_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[jobs] (
    [id] NVARCHAR(36) NOT NULL,
    [created_by_user_id] NVARCHAR(36),
    [title] NVARCHAR(300) NOT NULL,
    [company] NVARCHAR(200) NOT NULL,
    [location] NVARCHAR(255),
    [city] NVARCHAR(120),
    [country] NVARCHAR(120),
    [remote_type] NVARCHAR(40) NOT NULL CONSTRAINT [jobs_remote_type_df] DEFAULT 'UNKNOWN',
    [job_type] NVARCHAR(40) NOT NULL CONSTRAINT [jobs_job_type_df] DEFAULT 'UNKNOWN',
    [seniority] NVARCHAR(80),
    [experience_required] NVARCHAR(120),
    [posted_date] DATETIME2,
    [source] NVARCHAR(120),
    [source_url] NVARCHAR(2048),
    [application_url] NVARCHAR(2048),
    [company_url] NVARCHAR(2048),
    [description] NVARCHAR(max) NOT NULL,
    [required_skills] NVARCHAR(max) NOT NULL CONSTRAINT [jobs_required_skills_df] DEFAULT '[]',
    [preferred_skills] NVARCHAR(max) NOT NULL CONSTRAINT [jobs_preferred_skills_df] DEFAULT '[]',
    [salary] NVARCHAR(120),
    [currency] NVARCHAR(20),
    [visa_sponsorship] NVARCHAR(80),
    [relocation] NVARCHAR(80),
    [hr_email] NVARCHAR(320),
    [description_hash] NVARCHAR(64) NOT NULL,
    [status] NVARCHAR(40) NOT NULL CONSTRAINT [jobs_status_df] DEFAULT 'FOUND',
    [created_at] DATETIME2 NOT NULL CONSTRAINT [jobs_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [jobs_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [jobs_title_company_description_hash_key] UNIQUE NONCLUSTERED ([title],[company],[description_hash])
);

-- CreateTable
CREATE TABLE [dbo].[job_matches] (
    [id] NVARCHAR(36) NOT NULL,
    [user_id] NVARCHAR(36) NOT NULL,
    [resume_id] NVARCHAR(36) NOT NULL,
    [job_id] NVARCHAR(36) NOT NULL,
    [match_score] INT NOT NULL,
    [fit_category] NVARCHAR(40) NOT NULL,
    [recommendation] NVARCHAR(40) NOT NULL CONSTRAINT [job_matches_recommendation_df] DEFAULT 'SAVE',
    [matched_skills] NVARCHAR(max) NOT NULL CONSTRAINT [job_matches_matched_skills_df] DEFAULT '[]',
    [missing_skills] NVARCHAR(max) NOT NULL CONSTRAINT [job_matches_missing_skills_df] DEFAULT '[]',
    [domain_match] NVARCHAR(255),
    [experience_match] NVARCHAR(255),
    [location_match] NVARCHAR(255),
    [visa_relocation_match] NVARCHAR(255),
    [ai_reason] NVARCHAR(max) NOT NULL,
    [risk_flags] NVARCHAR(max) NOT NULL CONSTRAINT [job_matches_risk_flags_df] DEFAULT '[]',
    [suggested_resume_changes] NVARCHAR(max) NOT NULL CONSTRAINT [job_matches_suggested_resume_changes_df] DEFAULT '[]',
    [created_at] DATETIME2 NOT NULL CONSTRAINT [job_matches_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [job_matches_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [job_matches_user_id_resume_id_job_id_key] UNIQUE NONCLUSTERED ([user_id],[resume_id],[job_id])
);

-- CreateTable
CREATE TABLE [dbo].[tailored_resumes] (
    [id] NVARCHAR(36) NOT NULL,
    [user_id] NVARCHAR(36) NOT NULL,
    [job_id] NVARCHAR(36) NOT NULL,
    [resume_id] NVARCHAR(36) NOT NULL,
    [content] NVARCHAR(max) NOT NULL,
    [file_url_pdf] NVARCHAR(2048),
    [file_url_docx] NVARCHAR(2048),
    [ats_score] INT NOT NULL,
    [ats_keywords] NVARCHAR(max) NOT NULL CONSTRAINT [tailored_resumes_ats_keywords_df] DEFAULT '[]',
    [missing_keywords] NVARCHAR(max) NOT NULL CONSTRAINT [tailored_resumes_missing_keywords_df] DEFAULT '[]',
    [difference_report] NVARCHAR(max) NOT NULL CONSTRAINT [tailored_resumes_difference_report_df] DEFAULT '[]',
    [created_at] DATETIME2 NOT NULL CONSTRAINT [tailored_resumes_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [tailored_resumes_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[cover_letters] (
    [id] NVARCHAR(36) NOT NULL,
    [user_id] NVARCHAR(36) NOT NULL,
    [job_id] NVARCHAR(36) NOT NULL,
    [content] NVARCHAR(max) NOT NULL,
    [file_url_pdf] NVARCHAR(2048),
    [tone] NVARCHAR(80),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [cover_letters_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [cover_letters_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[applications] (
    [id] NVARCHAR(36) NOT NULL,
    [user_id] NVARCHAR(36) NOT NULL,
    [job_id] NVARCHAR(36) NOT NULL,
    [job_match_id] NVARCHAR(36),
    [tailored_resume_id] NVARCHAR(36),
    [cover_letter_id] NVARCHAR(36),
    [status] NVARCHAR(40) NOT NULL CONSTRAINT [applications_status_df] DEFAULT 'WAITING_APPROVAL',
    [application_channel] NVARCHAR(40),
    [approval_required] BIT NOT NULL CONSTRAINT [applications_approval_required_df] DEFAULT 1,
    [approved_at] DATETIME2,
    [applied_at] DATETIME2,
    [notes] NVARCHAR(max),
    [failure_reason] NVARCHAR(max),
    [follow_up_date] DATETIME2,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [applications_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [applications_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [applications_user_id_job_id_key] UNIQUE NONCLUSTERED ([user_id],[job_id])
);

-- CreateTable
CREATE TABLE [dbo].[application_logs] (
    [id] NVARCHAR(36) NOT NULL,
    [application_id] NVARCHAR(36) NOT NULL,
    [action] NVARCHAR(100) NOT NULL,
    [message] NVARCHAR(max) NOT NULL,
    [metadata_json] NVARCHAR(max),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [application_logs_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [application_logs_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[gmail_accounts] (
    [id] NVARCHAR(36) NOT NULL,
    [user_id] NVARCHAR(36) NOT NULL,
    [email] NVARCHAR(320) NOT NULL,
    [access_token_encrypted] NVARCHAR(max) NOT NULL,
    [refresh_token_encrypted] NVARCHAR(max) NOT NULL,
    [token_expiry] DATETIME2 NOT NULL,
    [scopes] NVARCHAR(max) NOT NULL CONSTRAINT [gmail_accounts_scopes_df] DEFAULT '[]',
    [is_active] BIT NOT NULL CONSTRAINT [gmail_accounts_is_active_df] DEFAULT 1,
    [connected_at] DATETIME2 NOT NULL CONSTRAINT [gmail_accounts_connected_at_df] DEFAULT CURRENT_TIMESTAMP,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [gmail_accounts_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [gmail_accounts_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [gmail_accounts_user_id_email_key] UNIQUE NONCLUSTERED ([user_id],[email])
);

-- CreateTable
CREATE TABLE [dbo].[email_applications] (
    [id] NVARCHAR(36) NOT NULL,
    [application_id] NVARCHAR(36) NOT NULL,
    [user_id] NVARCHAR(36) NOT NULL,
    [recipient_email] NVARCHAR(320) NOT NULL,
    [subject] NVARCHAR(500) NOT NULL,
    [email_body] NVARCHAR(max) NOT NULL,
    [attachments_json] NVARCHAR(max),
    [sent_at] DATETIME2,
    [status] NVARCHAR(40) NOT NULL CONSTRAINT [email_applications_status_df] DEFAULT 'DRAFT',
    [gmail_message_id] NVARCHAR(255),
    [gmail_thread_id] NVARCHAR(255),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [email_applications_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [email_applications_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[email_replies] (
    [id] NVARCHAR(36) NOT NULL,
    [email_application_id] NVARCHAR(36) NOT NULL,
    [application_id] NVARCHAR(36) NOT NULL,
    [sender_email] NVARCHAR(320) NOT NULL,
    [subject] NVARCHAR(500) NOT NULL,
    [body] NVARCHAR(max) NOT NULL,
    [reply_type] NVARCHAR(40) NOT NULL,
    [priority] NVARCHAR(40) NOT NULL,
    [ai_summary] NVARCHAR(max) NOT NULL,
    [suggested_response] NVARCHAR(max),
    [received_at] DATETIME2 NOT NULL,
    [reviewed_at] DATETIME2,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [email_replies_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [email_replies_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[recruiters] (
    [id] NVARCHAR(36) NOT NULL,
    [user_id] NVARCHAR(36) NOT NULL,
    [name] NVARCHAR(255),
    [email] NVARCHAR(320) NOT NULL,
    [company] NVARCHAR(255),
    [linkedin_url] NVARCHAR(2048),
    [phone] NVARCHAR(50),
    [country] NVARCHAR(120),
    [status] NVARCHAR(40) NOT NULL CONSTRAINT [recruiters_status_df] DEFAULT 'NEW',
    [last_contacted_at] DATETIME2,
    [follow_up_date] DATETIME2,
    [notes] NVARCHAR(max),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [recruiters_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [recruiters_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [recruiters_user_id_email_key] UNIQUE NONCLUSTERED ([user_id],[email])
);

-- CreateTable
CREATE TABLE [dbo].[search_keywords] (
    [id] NVARCHAR(36) NOT NULL,
    [user_id] NVARCHAR(36) NOT NULL,
    [keyword] NVARCHAR(255) NOT NULL,
    [location] NVARCHAR(255),
    [country] NVARCHAR(120),
    [is_active] BIT NOT NULL CONSTRAINT [search_keywords_is_active_df] DEFAULT 1,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [search_keywords_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [search_keywords_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[notifications] (
    [id] NVARCHAR(36) NOT NULL,
    [user_id] NVARCHAR(36) NOT NULL,
    [title] NVARCHAR(255) NOT NULL,
    [message] NVARCHAR(max) NOT NULL,
    [type] NVARCHAR(40) NOT NULL,
    [is_read] BIT NOT NULL CONSTRAINT [notifications_is_read_df] DEFAULT 0,
    [metadata_json] NVARCHAR(max),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [notifications_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [notifications_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[app_settings] (
    [id] NVARCHAR(36) NOT NULL,
    [user_id] NVARCHAR(36) NOT NULL,
    [ai_provider] NVARCHAR(40) NOT NULL CONSTRAINT [app_settings_ai_provider_df] DEFAULT 'OPENAI',
    [auto_generate_resume] BIT NOT NULL CONSTRAINT [app_settings_auto_generate_resume_df] DEFAULT 1,
    [auto_generate_cover_letter] BIT NOT NULL CONSTRAINT [app_settings_auto_generate_cover_letter_df] DEFAULT 1,
    [email_applications_enabled] BIT NOT NULL CONSTRAINT [app_settings_email_applications_enabled_df] DEFAULT 0,
    [playwright_enabled] BIT NOT NULL CONSTRAINT [app_settings_playwright_enabled_df] DEFAULT 0,
    [require_approval] BIT NOT NULL CONSTRAINT [app_settings_require_approval_df] DEFAULT 1,
    [search_schedule] NVARCHAR(100) NOT NULL CONSTRAINT [app_settings_search_schedule_df] DEFAULT '0 9,20 * * *',
    [notification_preferences_json] NVARCHAR(max),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [app_settings_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [app_settings_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [app_settings_user_id_key] UNIQUE NONCLUSTERED ([user_id])
);

-- CreateTable
CREATE TABLE [dbo].[audit_logs] (
    [id] NVARCHAR(36) NOT NULL,
    [user_id] NVARCHAR(36),
    [action] NVARCHAR(100) NOT NULL,
    [entity_type] NVARCHAR(100) NOT NULL,
    [entity_id] NVARCHAR(36),
    [metadata_json] NVARCHAR(max),
    [ip_address] NVARCHAR(45),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [audit_logs_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [audit_logs_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [refresh_tokens_user_id_idx] ON [dbo].[refresh_tokens]([user_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [resumes_user_id_is_active_idx] ON [dbo].[resumes]([user_id], [is_active]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [jobs_created_by_user_id_idx] ON [dbo].[jobs]([created_by_user_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [jobs_status_posted_date_idx] ON [dbo].[jobs]([status], [posted_date]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [job_matches_user_id_match_score_idx] ON [dbo].[job_matches]([user_id], [match_score]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [tailored_resumes_user_id_job_id_idx] ON [dbo].[tailored_resumes]([user_id], [job_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [cover_letters_user_id_job_id_idx] ON [dbo].[cover_letters]([user_id], [job_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [applications_user_id_status_idx] ON [dbo].[applications]([user_id], [status]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [application_logs_application_id_created_at_idx] ON [dbo].[application_logs]([application_id], [created_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [email_applications_user_id_status_idx] ON [dbo].[email_applications]([user_id], [status]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [email_replies_application_id_received_at_idx] ON [dbo].[email_replies]([application_id], [received_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [search_keywords_user_id_is_active_idx] ON [dbo].[search_keywords]([user_id], [is_active]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [notifications_user_id_is_read_idx] ON [dbo].[notifications]([user_id], [is_read]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [audit_logs_user_id_created_at_idx] ON [dbo].[audit_logs]([user_id], [created_at]);

-- AddForeignKey
ALTER TABLE [dbo].[user_profiles] ADD CONSTRAINT [user_profiles_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[refresh_tokens] ADD CONSTRAINT [refresh_tokens_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[resumes] ADD CONSTRAINT [resumes_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[jobs] ADD CONSTRAINT [jobs_created_by_user_id_fkey] FOREIGN KEY ([created_by_user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[job_matches] ADD CONSTRAINT [job_matches_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[job_matches] ADD CONSTRAINT [job_matches_resume_id_fkey] FOREIGN KEY ([resume_id]) REFERENCES [dbo].[resumes]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[job_matches] ADD CONSTRAINT [job_matches_job_id_fkey] FOREIGN KEY ([job_id]) REFERENCES [dbo].[jobs]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[tailored_resumes] ADD CONSTRAINT [tailored_resumes_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[tailored_resumes] ADD CONSTRAINT [tailored_resumes_job_id_fkey] FOREIGN KEY ([job_id]) REFERENCES [dbo].[jobs]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[tailored_resumes] ADD CONSTRAINT [tailored_resumes_resume_id_fkey] FOREIGN KEY ([resume_id]) REFERENCES [dbo].[resumes]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[cover_letters] ADD CONSTRAINT [cover_letters_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[cover_letters] ADD CONSTRAINT [cover_letters_job_id_fkey] FOREIGN KEY ([job_id]) REFERENCES [dbo].[jobs]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[applications] ADD CONSTRAINT [applications_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[applications] ADD CONSTRAINT [applications_job_id_fkey] FOREIGN KEY ([job_id]) REFERENCES [dbo].[jobs]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[applications] ADD CONSTRAINT [applications_job_match_id_fkey] FOREIGN KEY ([job_match_id]) REFERENCES [dbo].[job_matches]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[applications] ADD CONSTRAINT [applications_tailored_resume_id_fkey] FOREIGN KEY ([tailored_resume_id]) REFERENCES [dbo].[tailored_resumes]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[applications] ADD CONSTRAINT [applications_cover_letter_id_fkey] FOREIGN KEY ([cover_letter_id]) REFERENCES [dbo].[cover_letters]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[application_logs] ADD CONSTRAINT [application_logs_application_id_fkey] FOREIGN KEY ([application_id]) REFERENCES [dbo].[applications]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[gmail_accounts] ADD CONSTRAINT [gmail_accounts_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[email_applications] ADD CONSTRAINT [email_applications_application_id_fkey] FOREIGN KEY ([application_id]) REFERENCES [dbo].[applications]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[email_applications] ADD CONSTRAINT [email_applications_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[email_replies] ADD CONSTRAINT [email_replies_email_application_id_fkey] FOREIGN KEY ([email_application_id]) REFERENCES [dbo].[email_applications]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[email_replies] ADD CONSTRAINT [email_replies_application_id_fkey] FOREIGN KEY ([application_id]) REFERENCES [dbo].[applications]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[recruiters] ADD CONSTRAINT [recruiters_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[search_keywords] ADD CONSTRAINT [search_keywords_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[notifications] ADD CONSTRAINT [notifications_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[app_settings] ADD CONSTRAINT [app_settings_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[audit_logs] ADD CONSTRAINT [audit_logs_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
