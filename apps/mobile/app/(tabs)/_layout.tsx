import { useAuth } from "@clerk/clerk-expo";
import { Redirect, Tabs } from "expo-router";
import React from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomTabBar } from "expo-router/tabs";
import { t } from "@sendtally/features/i18n";
import { useFirstRun } from "@sendtally/features/settings";
import { colors, fonts } from "@sendtally/design/tokens";
import { Icon, type IconName } from "../../components/Icon";
import { LiveBar } from "../../features/live-session/LiveBar";
import { JustLoggedToast } from "../../features/training/activity/JustLoggedToast";
import { RestStrip } from "../../features/live-session/RestStrip";
import { useApi } from "../../lib/api";

const SELECTED_RULE_HEIGHT = 3;

const SHOWN = ["train", "climb"];

type TabState = React.ComponentProps<typeof BottomTabBar>["state"];

/** Only the tabs in the bar, so VoiceOver counts two, not the old routes that redirect. */
function shownTabs(state: TabState): TabState {
  const routes = state.routes.filter((r) => SHOWN.includes(r.name));
  const focused = state.routes[state.index]?.name;
  return {
    ...state,
    routes,
    index: Math.max(
      0,
      routes.findIndex((r) => r.name === focused)
    ),
  };
}

function tabIcon(name: IconName): (props: { focused: boolean }) => React.ReactElement {
  return function TabIcon({ focused }) {
    return (
      <View style={{ alignItems: "center", justifyContent: "center" }}>
        {focused && (
          <View
            style={{
              position: "absolute",
              top: -8,
              left: 0,
              right: 0,
              height: SELECTED_RULE_HEIGHT,
              borderRadius: 2,
              backgroundColor: colors.gold,
            }}
          />
        )}
        <Icon
          name={name}
          color={focused ? colors.gold : colors.textMuted}
          strokeWidth={focused ? 2.3 : 1.7}
        />
      </View>
    );
  };
}

export default function TabsLayout(): React.ReactElement | null {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return null;
  if (!isSignedIn) return <Redirect href="/sign-in" />;
  return <SignedInTabs />;
}

function SignedInTabs(): React.ReactElement | null {
  const insets = useSafeAreaInsets();
  const show = useFirstRun(useApi());
  if (show === null) return null;
  if (show) return <Redirect href="/first-run" />;

  return (
    <Tabs
      tabBar={(props) => (
        <View>
          <JustLoggedToast />
          <LiveBar />
          <RestStrip />
          <BottomTabBar {...props} state={shownTabs(props.state)} />
        </View>
      )}
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          height: 62 + insets.bottom,
          backgroundColor: colors.surfaceSoft,
          borderTopColor: colors.lineOnLight,
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: colors.gunmetal,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarItemStyle: { marginHorizontal: 4, marginVertical: 5 },
        tabBarLabelPosition: "below-icon",
        tabBarLabelStyle: {
          fontFamily: fonts.monoMedium,
          fontSize: 10,
          letterSpacing: 0.6,
          textTransform: "uppercase",
        },
      }}
    >
      <Tabs.Screen
        name="train"
        options={{ tabBarLabel: t("statistics.training"), tabBarIcon: tabIcon("train") }}
      />
      <Tabs.Screen
        name="climb"
        options={{ tabBarLabel: t("statistics.climbing"), tabBarIcon: tabIcon("climb") }}
      />
      <Tabs.Screen name="today" options={{ href: null }} />
      <Tabs.Screen name="sessions" options={{ href: null }} />
      <Tabs.Screen name="stats" options={{ href: null }} />
    </Tabs>
  );
}
