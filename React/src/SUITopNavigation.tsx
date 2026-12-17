import type { CSSProperties, ReactNode } from 'react';
import { useSUINavigator } from './environment';
import { SUIIcon } from './icons';
import { SUIGlass } from './SUIGlass';
import {
  SUIEnvironment, SUIColor, SUISpacing, suiFont, suiGradientBackground, type SUIGradientName,
} from './tokens';

export type SUITopNavigationMode =
  | { kind: 'native'; supportIcon?: string; homeIcon?: string }
  | { kind: 'nativeButton'; icon: string; title: string }
  | { kind: 'textButton'; title: string }
  | { kind: 'miniApp'; moreIcon?: string; closeIcon?: string };

export const SUITopNavigationModeNative: SUITopNavigationMode = { kind: 'native' };

export interface SUITopNavigationModel {
  title?: string;
  showsLeftButton?: boolean;
  showsPageName?: boolean;
  showsRightButton?: boolean;
  showsAdditionalButton?: boolean;
  leftButtonIcon?: string;
  additionalButtonIcon?: string;
  additionalButtonAccessibilityLabel?: string;
  mode?: SUITopNavigationMode;
  badgeCount?: number;
}

export interface SUITopNavigationActions {
  onBack?: () => void;
  onAdditional?: () => void;
  onSupport?: () => void;
  onHome?: () => void;
  onMainButton?: () => void;
  onMore?: () => void;
  onClose?: () => void;
}

export const SUITopNavigationHeight = 56;

function GlassSquareButton(props: {
  icon: string;
  label?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button" onClick={props.onClick} aria-label={props.label ?? ''}
      style={{
        position: 'relative', width: 32, height: 32, padding: 0, border: 'none', background: 'none',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        cursor: 'pointer', WebkitTapHighlightColor: 'transparent', borderRadius: 16,
      }}
    >
      <span style={{ position: 'absolute', inset: 0 }}>
        <SUIGlass cornerRadius={16} shadowStyle="md" />
      </span>
      <span style={{ position: 'relative', display: 'inline-flex', lineHeight: 0 }}>
        <SUIIcon name={props.icon} size={24} tint={SUIColor.Content.neutral_strong} />
      </span>
    </button>
  );
}

function Pill(props: { children: ReactNode }) {
  return (
    <span style={{
      position: 'relative', display: 'inline-flex', alignItems: 'center', flexShrink: 0,
    }}>
      <span style={{ position: 'absolute', inset: 0 }}>
        <SUIGlass cornerRadius={16} shadowStyle="md" />
      </span>
      <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
        {props.children}
      </span>
    </span>
  );
}

function PillIconButton(props: { icon: string; label: string; onClick: () => void }) {
  return (
    <button
      type="button" onClick={props.onClick} aria-label={props.label}
      style={{
        width: 40, height: 32, padding: 0, border: 'none', background: 'none',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', WebkitTapHighlightColor: 'transparent',
        color: SUIColor.Content.neutral_strong,
      }}
    >
      <SUIIcon name={props.icon} size={24} />
    </button>
  );
}

function PillDivider() {
  return (
    <span aria-hidden="true" style={{
      width: 1, height: 16, borderRadius: 0.5, background: 'rgba(0,0,0,0.102)', flexShrink: 0,
    }} />
  );
}

function pillTitleText(title: string) {
  return (
    <span style={{
      ...suiFont('bold', 'sm', 'sm'), color: SUIColor.Content.neutral_strong,
      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
    }}>
      {title}
    </span>
  );
}

/**
 * SUITopNavigation: thanh điều hướng trên cùng cao 56.
 * Hành động để trống thì đi qua SUINavigator (context) cho back / về trang chủ / mở hỗ trợ.
 */
export function SUITopNavigation(props: {
  model: SUITopNavigationModel;
  actions?: SUITopNavigationActions;
  style?: CSSProperties;
}) {
  const { model, actions = {}, style } = props;
  const nav = useSUINavigator();
  const mode: SUITopNavigationMode = model.mode ?? { kind: 'native' };

  const title = model.title;
  const showsTitle = (model.showsPageName ?? true) && !!title;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: SUISpacing.x8,
      paddingInline: SUISpacing.x16, height: SUITopNavigationHeight,
      boxSizing: 'border-box', width: '100%', ...style,
    }}>
      {(model.showsLeftButton ?? true) && (
        <GlassSquareButton
          icon={model.leftButtonIcon ?? 'ic_arrow_left_line'}
          onClick={() => { if (actions.onBack) actions.onBack(); else nav.pop(); }} />
      )}
      {showsTitle && (
        <span style={{
          ...suiFont('bold', 'lg', 'lg'), color: SUIColor.Content.neutral_strong,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {title}
        </span>
      )}
      {model.badgeCount !== undefined && model.badgeCount > 0 && (
        <span style={{
          ...suiFont('bold', 'xs'), color: SUIColor.Content.neutral_white,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          paddingInline: 6, minWidth: 20, minHeight: 20, boxSizing: 'border-box',
          borderRadius: 999, background: SUIColor.Background.danger_strong,
          border: '1px solid #FFFFFF', flexShrink: 0,
        }}>
          {model.badgeCount}
        </span>
      )}
      <span style={{ flex: 1 }} />
      {model.showsAdditionalButton && (
        <GlassSquareButton
          icon={model.additionalButtonIcon ?? 'ic_arrow_curve_up_right_line'}
          label={model.additionalButtonAccessibilityLabel ?? ''}
          onClick={() => actions.onAdditional?.()} />
      )}
      {model.showsRightButton && (
        mode.kind === 'native' ? (
          <Pill>
            <PillIconButton
              icon={mode.supportIcon ?? 'ic_headphone_mic_line'}
              label={SUIEnvironment.localize('sim_btn_support')}
              onClick={() => { if (actions.onSupport) actions.onSupport(); else nav.showSupport(); }} />
            <PillDivider />
            <PillIconButton
              icon={mode.homeIcon ?? 'ic_house_line'}
              label={SUIEnvironment.localize('back_to_home_schedule_store')}
              onClick={() => { if (actions.onHome) actions.onHome(); else nav.backToHome(); }} />
          </Pill>
        ) : mode.kind === 'nativeButton' ? (
          <Pill>
            <button
              type="button" aria-label={mode.title} onClick={() => actions.onMainButton?.()}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 4, height: 32,
                paddingInline: 10, background: 'none', border: 'none', cursor: 'pointer',
                fontFamily: 'inherit', WebkitTapHighlightColor: 'transparent',
                color: SUIColor.Content.neutral_strong,
              }}
            >
              <SUIIcon name={mode.icon} size={24} />
              {pillTitleText(mode.title)}
            </button>
          </Pill>
        ) : mode.kind === 'textButton' ? (
          <Pill>
            <button
              type="button" aria-label={mode.title} onClick={() => actions.onMainButton?.()}
              style={{
                display: 'inline-flex', alignItems: 'center', height: 32, paddingInline: 10,
                background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              {pillTitleText(mode.title)}
            </button>
          </Pill>
        ) : (
          <Pill>
            <PillIconButton
              icon={mode.moreIcon ?? 'ic_ellipsis_horizontal_line'}
              label={SUIEnvironment.localize('GR_8')}
              onClick={() => actions.onMore?.()} />
            <PillDivider />
            <PillIconButton
              icon={mode.closeIcon ?? 'ic_xmark_small_line'}
              label={SUIEnvironment.localize('Đóng')}
              onClick={() => actions.onClose?.()} />
          </Pill>
        )
      )}
    </div>
  );
}

/**
 * SUIScaffold: khung màn — nền gradient, top navigation và nội dung.
 * navigationOverlaysContent cho nội dung chạy dưới thanh điều hướng (không chừa padding trên).
 */
export function SUIScaffold(props: {
  navigation: SUITopNavigationModel;
  background?: SUIGradientName | null;
  navigationOverlaysContent?: boolean;
  navigationActions?: SUITopNavigationActions;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  const {
    navigation, background = 'linearBG02', navigationOverlaysContent = false,
    navigationActions, children, style,
  } = props;
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', ...style }}>
      {background && (
        <div aria-hidden="true" style={{
          position: 'absolute', inset: 0, background: suiGradientBackground(background),
        }} />
      )}
      <div style={{
        position: 'relative', height: '100%', overflowY: 'auto',
        paddingTop: navigationOverlaysContent ? 0 : SUITopNavigationHeight,
        boxSizing: 'border-box',
      }}>
        {children}
      </div>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 }}>
        <SUITopNavigation model={navigation} actions={navigationActions} />
      </div>
    </div>
  );
}
