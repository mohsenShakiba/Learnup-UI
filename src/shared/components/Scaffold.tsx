import { Box } from "@mui/material";
import type { ReactNode } from "react";
import { pageLayout } from "../theme/pageLayout";

type ScaffoldProps = {
  header?: ReactNode;
  children: ReactNode;
  disableBottomPadding?: boolean;
};

export function Scaffold({
  header,
  children,
  disableBottomPadding,
}: ScaffoldProps) {
  return (
    <Box
      sx={{
        p: 0,
        position: "relative",
        height: "100%",
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {header && <>{header}</>}
      <Box
        component="main"
        sx={{
          ...pageLayout,
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
          overflowY: "auto",
          pt: 2,
          pb: disableBottomPadding ? 2 : 11,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
