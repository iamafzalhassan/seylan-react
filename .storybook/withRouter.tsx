import type { FunctionComponent } from "react";

import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from "@tanstack/react-router";

export const withRouter = (Story: FunctionComponent) => <RouterProvider router={createRouter({ defaultNotFoundComponent: Story, history: createMemoryHistory(), routeTree: createRootRoute({ component: Story }) })} />;
