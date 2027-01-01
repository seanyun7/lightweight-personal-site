#!/usr/bin/env node

import { checkContent, ContentPipelineError, syncContent } from "./pipeline.mjs";

const checkOnly = process.argv.includes("--check");
const unsupportedArguments = process.argv.slice(2).filter((argument) => argument !== "--check");

if (unsupportedArguments.length > 0) {
  console.error(`Unknown argument(s): ${unsupportedArguments.join(", ")}`);
  process.exitCode = 2;
} else {
  try {
    if (checkOnly) {
      const result = await checkContent();
      if (result.errors.length > 0) {
        console.error("Generated content is not synchronized:");
        result.errors.forEach((error) => console.error(`- ${error}`));
        console.error("Run npm run content:sync to refresh the local output.");
        process.exitCode = 1;
      } else {
        console.log(`Content check passed for ${result.notes.length} notes.`);
      }
    } else {
      const result = await syncContent();
      console.log(`Generated content for ${result.notes.length} notes.`);
    }
  } catch (error) {
    if (error instanceof ContentPipelineError) {
      console.error(`Content pipeline error: ${error.message}`);
      process.exitCode = 1;
    } else {
      throw error;
    }
  }
}
