import React, { ComponentType } from "react";
import { Composition } from "remotion";
import { MonthRecapVideo, defaultProps } from "./src/MonthRecap";
import { MonthRecapVertical, defaultPropsVertical } from "./src/MonthRecapVertical";
import { MonthRecapVertical2, defaultPropsV2 } from "./src/MonthRecapVertical2";
import { GoogleSearch, defaultPropsGS } from "./src/google_search/GoogleSearch";
import { GoogleSearchV2, defaultPropsV2 as defaultPropsGSV2 } from "./src/google_search/GoogleSearchV2";
import { recapSchema, CompositionSchema } from "./src/schema";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MonthRecap"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        component={MonthRecapVideo as ComponentType<any>}
        durationInFrames={540}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={defaultProps}
      />
      <Composition
        id="RecapVertical"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        component={MonthRecapVertical as ComponentType<any>}
        durationInFrames={990}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultPropsVertical}
      />
      <Composition
        id="RecapVertical2"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        component={MonthRecapVertical2 as ComponentType<any>}
        durationInFrames={990}
        fps={30}
        width={1080}
        height={1920}
        schema={recapSchema}
        defaultProps={defaultPropsV2}
      />
      <Composition
        id="google-search"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        component={GoogleSearch as ComponentType<any>}
        durationInFrames={1560}
        fps={30}
        width={1080}
        height={1920}
        schema={recapSchema}
        defaultProps={defaultPropsGS}
      />
      <Composition
        id="google-search-v2"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        component={GoogleSearchV2 as ComponentType<any>}
        durationInFrames={1200}
        fps={30}
        width={1080}
        height={1920}
        schema={CompositionSchema}
        defaultProps={defaultPropsGSV2}
      />
    </>
  );
};
