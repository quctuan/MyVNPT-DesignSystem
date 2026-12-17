import { useState, type ReactNode } from 'react';
import {
  SUIAlertCard, SUIBarChart, SUIBottomSheetList, SUIButton, SUICheckbox, SUICircularButton,
  SUIContextualMenu, SUICellItemRow, SUIFilterChip, SUIGlass, SUIHighlightText, SUIHTMLText,
  SUIInfoMessage, SUIIntroductionRow, SUILineProgress, SUIMarquee, SUIMoneyField,
  SUICircleProgress, SUINavigationOptionRow, SUINudgeCard, SUIPaddingLabel, SUIPageIndicator, SUIPillTabButton,
  SUISection, SUISectionTitle,
  SUIPillTabs, SUIPopupCard, SUIProgressTracking, SUIPullRefreshScrollView, SUIRadioOption,
  SUIRoundedChart, SUIScrollView, SUISnackbar, SUIStandardTabs, SUIStatusChip, SUIStatusDot,
  SUIStepProgress, SUITabbar, SUITag, SUITimePickerPanel, SUITopNavigation, SUIToastView,
  createSUITimePickerState, SUIColor, suiStepIconAsset, type SUITimePickerState,
} from '../src/index';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 32 }}>
      <h2 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 12px', color: SUIColor.Gray.s900 }}>{title}</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>{children}</div>
    </section>
  );
}

function Row({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>{children}</div>
  );
}

export default function App() {
  const [checked, setChecked] = useState(false);
  const [radio, setRadio] = useState(false);
  const [amount, setAmount] = useState(50000);
  const [pillSelection, setPillSelection] = useState(0);
  const [segmented, setSegmented] = useState(1);
  const [standard, setStandard] = useState(0);
  const [tabbar, setTabbar] = useState(0);
  const [timeState, setTimeState] = useState<SUITimePickerState>(() => createSUITimePickerState({ isRange: true, title: 'Chọn khoảng thời gian' }));

  return (
    <div style={{
      maxWidth: 430, margin: '0 auto', padding: 16,
      background: '#FFFFFF',
      fontFamily: '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    }}>
      <Section title="SUIButton">
        <SUIButton title="Primary" />
        <Row>
          <span style={{ flex: 1 }}><SUIButton title="Secondary" style="defaultSecondary" /></span>
          <span style={{ flex: 1 }}><SUIButton title="Tertiary" style="defaultTertiary" /></span>
        </Row>
        <Row>
          <span style={{ flex: 1 }}><SUIButton title="Danger" style="dangerPrimary" /></span>
          <span style={{ flex: 1 }}><SUIButton title="Success" style="successPrimary" /></span>
        </Row>
        <Row>
          <span style={{ flex: 1 }}><SUIButton title="Text" style="defaultText" /></span>
          <span style={{ flex: 1 }}><SUIButton title="Mở khóa" style="defaultPrimary" size="medium" iconLeft="ic_plus_line" /></span>
          <span style={{ flex: 1 }}><SUIButton title="Bị tắt" disabled /></span>
        </Row>
        <div style={{ background: 'linear-gradient(180deg, #E2F1FB, #EFF6FA)', padding: 12, borderRadius: 12 }}>
          <SUIButton title="Glass" style="glassDefault" />
        </div>
      </Section>

      <Section title="SUICheckbox / SUIRadioOption / SUIFilterChip / SUICircularButton">
        <SUICheckbox title="Checkbox" isSelected={checked} onIsSelectedChange={setChecked} />
        <SUICheckbox title="Checkbox bên trái" isSelected={checked} onIsSelectedChange={setChecked} side="left" />
        <SUIRadioOption title="Radio" isSelected={radio} onIsSelectedChange={setRadio} />
        <SUICheckbox title="Disabled đã chọn" isSelected isDisabled />
        <Row>
          <SUIFilterChip title="Đang chọn" isActive />
          <SUIFilterChip title="Bộ lọc" iconRight="ic_chevron_right_line" />
          <SUIFilterChip title="Icon trái" isActive iconLeft="ic_plus_line" />
        </Row>
        <Row>
          <SUICircularButton icon="ic_plus_line" title="Thêm" />
          <SUICircularButton icon="ic_house_line" />
        </Row>
      </Section>

      <Section title="SUIMoneyField">
        <SUIMoneyField value={amount} onValueChange={setAmount} header="Số tiền" hint="Tối thiểu 100.000" placeholder="Nhập số tiền" />
        <SUIMoneyField value={200000} header="Đã đạt tối thiểu" hint="Tối thiểu 100.000" />
        <SUIMoneyField header="Trống" hint="Tối thiểu 100.000" placeholder="Nhập số tiền" />
      </Section>

      <Section title="SUIBottomSheetList">
        <div style={{ border: `1px solid ${SUIColor.Border.neutral_light}`, borderRadius: 16, overflow: 'hidden' }}>
          <SUIBottomSheetList
            title="Chọn phương thức thanh toán"
            items={[
              { title: 'Thẻ ngân hàng', subTitle: 'Visa, Master, JCB' },
              { title: 'Ví điện tử', subTitle: 'My VNPT Pay' },
              { title: 'Facebook', type: 'facebook' },
            ]} />
        </div>
      </Section>

      <Section title="SUIToastView / SUISnackbar">
        <SUIToastView message="Thanh toán thành công" state="success" />
        <SUIToastView message="Thanh toán thất bại" state="error" />
        <SUISnackbar title="Đã lưu thay đổi" iconName="ic_check_circle_filled" actionTitle="Hoàn tác" duration={null} />
      </Section>

      <Section title="SUIAlertCard / SUINudgeCard / SUIInfoMessage">
        <SUIAlertCard type="neutral" message="Thông báo trung tính" />
        <SUIAlertCard type="positive" message="Thành công" />
        <SUIAlertCard type="destructive" message="Có lỗi xảy ra" />
        <SUIAlertCard type="warning" message="Cảnh báo, bấm được" showsChevron onTap={() => {}} />
        <SUIAlertCard type="multiple" message="Nhiều nội dung, tiêu đề đậm và có mũi tên" onTap={() => {}} />
        <SUINudgeCard image="ic_check_circle_filled" title="Hướng dẫn" subTitle="Mô tả ngắn" buttonTitle="Xem ngay" buttonIcon="ic_arrow_right_line" />
        <SUINudgeCard type="infor" image="ic_check_circle_filled" title="Thông tin" subTitle="Mô tả ngắn" />
        <SUIInfoMessage image="ic_check_circle_filled" text="Tin nhắn thông tin" />
        <SUIInfoMessage image="ic_check_circle_filled" text="Icon tô màu thương hiệu" tintColor={SUIColor.Content.brand_default} />
      </Section>

      <Section title="SUIGlass">
        <div style={{
          height: 96, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'linear-gradient(135deg, #3079FF, #33CC80)',
        }}>
          <span style={{ position: 'relative', padding: '12px 20px', borderRadius: 16 }}>
            <span style={{ position: 'absolute', inset: 0 }}><SUIGlass cornerRadius={16} /></span>
            <span style={{ position: 'relative', fontWeight: 600 }}>Glass</span>
          </span>
        </div>
      </Section>

      <Section title="Progress">
        <SUILineProgress progress={0.1} />
        <SUILineProgress progress={0.65} />
        <Row>
          <SUIStepProgress items={['Bước 1', 'Bước 2', 'Bước 3'].map((title) => ({ title }))} currentIndex={1} />
        </Row>
        <SUIStepProgress totalSteps={4} currentIndex={1} icons={[suiStepIconAsset('ic_check_circle_filled'), null, null, null]} />
        <SUIProgressTracking titles={['Một', 'Hai', 'Ba']} currentStep={1}
          selectedImages={['ic_check_circle_filled']} normalImages={['ic_chevron_right_line']} />
        <Row>
          {(['brand', 'success', 'warning', 'danger', 'cancel'] as const).map((s) => (
            <SUIStatusChip key={s} title={s} style={s} />
          ))}
        </Row>
        <Row>
          <SUIStatusDot title="Đang hoạt động" />
          <SUIStatusDot title="Bị khoá" color={SUIColor.Content.danger_default} />
        </Row>
        <Row>
          <SUIPageIndicator numberOfPages={4} currentIndex={1} />
          <SUIPageIndicator numberOfPages={4} currentIndex={2} type="slider" />
        </Row>
      </Section>

      <Section title="SUITag / SUIPaddingLabel / SUIMarquee">
        <Row>
          <SUITag text="Mới" />
          <SUITag text="Hot" type="red" />
          <SUITag text="Sắp hết" type="yellow" />
          <SUIPaddingLabel text="Nhãn đệm" />
        </Row>
        <div style={{ width: 200 }}>
          <SUIMarquee text="Một dòng chữ rất dài sẽ chạy vòng khi không vừa khung hiển thị" />
        </div>
      </Section>

      <Section title="SUIRows">
        <SUINavigationOptionRow title="Tiêu đề" subTitle="Mô tả ngắn của dòng" leftImage="ic_check_circle_filled" rightImage="ic_chevron_right_line" />
        <SUICellItemRow title="Mã giao dịch" content="VNPT123456" />
        <SUICellItemRow title="Không có icon" content="Giá trị" icon="" />
      </Section>

      <Section title="Tabs">
        <Row>
          <SUIPillTabButton title="Chọn" isSelected />
          <SUIPillTabButton title="Thường" />
          <SUIPillTabButton title="Tắt" disabled />
        </Row>
        <SUIPillTabs titles={['Di động', 'Internet', 'Truyền hình']} selection={pillSelection} onSelectionChange={setPillSelection} />
        <SUIPillTabs titles={['Di động', 'Internet', 'Truyền hình', 'Hoá đơn', 'Ưu đãi', 'Khác']} selection={0} />
        {/* segmented nằm trong import vòng qua SUITabs */}
        <SegmentedRow value={segmented} onChange={setSegmented} />
        <SUIStandardTabs titles={['Di động', 'Internet', 'Truyền hình']} selection={standard} onSelectionChange={setStandard} />
        <SUIStandardTabs titles={['Một', 'Hai', 'Ba', 'Bốn', 'Năm']} selection={3} />
      </Section>

      <Section title="SUITabbar">
        <SUITabbar
          tabs={[
            { title: 'Trang chủ', icon: 'ic_house_line' },
            { title: 'Dịch vụ', icon: 'ic_plus_line' },
            { title: 'Cửa hàng', icon: 'ic_chevron_right_line' },
            { title: 'Thêm', icon: 'ic_ellipsis_horizontal_line' },
          ]}
          selectedIndex={tabbar}
          onSelectedIndexChange={setTabbar}
          quickActionIcon="ic_plus_line" />
      </Section>

      <Section title="SUITopNavigation">
        <div style={{ border: `1px solid ${SUIColor.Border.neutral_light}`, borderRadius: 12 }}>
          <SUITopNavigation model={{ title: 'Quản lý gói cước', showsRightButton: true, badgeCount: 3 }} />
        </div>
      </Section>

      <Section title="SUIContextualMenu">
        <SUIContextualMenu config={{ sections: [
          { kind: 'selection', title: 'Sắp xếp', items: [{ title: 'Mới nhất', icon: '' }, { title: 'Cũ nhất', icon: '' }], selectedIndex: 0 },
          { kind: 'navigation', title: null, items: [{ title: 'Cài đặt', icon: '' }] },
        ] }} />
      </Section>

      <Section title="Charts">
        <SUIBarChart items={[
          { label: 'T2', value: 3 }, { label: 'T3', value: 8 }, { label: 'T4', value: 5 },
          { label: 'T5', value: 0 }, { label: 'T6', value: 10 },
        ]} selectedIndex={2} />
        <SUIRoundedChart progress={0.6} />
      </Section>

      <Section title="SUIPopupCard">
        <SUIPopupCard data={{
          title: 'Xác nhận',
          message: 'Bạn có chắc chắn muốn hủy gói cước đang sử dụng không?',
          actionLeft: 'Huỷ',
          actionRight: 'Đồng ý',
        }} />
      </Section>

      <Section title="SUITimePickerPanel">
        <div style={{ border: `1px solid ${SUIColor.Border.neutral_light}`, borderRadius: 32, overflow: 'hidden' }}>
          <SUITimePickerPanel state={timeState} onStateChange={setTimeState} />
        </div>
      </Section>

      <Section title="SUIPullRefreshScrollView">
        <div style={{ height: 180, border: `1px solid ${SUIColor.Border.neutral_light}`, borderRadius: 16, overflow: 'hidden' }}>
          <SUIPullRefreshScrollView onRefresh={async () => {}}>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} style={{ height: 40, borderRadius: 8, background: SUIColor.Background.neutral_light }} />
              ))}
            </div>
          </SUIPullRefreshScrollView>
        </div>
      </Section>

      <Section title="SUIScrollView">
        <div style={{ height: 120, border: `1px solid ${SUIColor.Border.neutral_light}`, borderRadius: 12, overflow: 'hidden' }}>
          <SUIScrollView>
            <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} style={{ height: 32, borderRadius: 8, background: SUIColor.Background.brand_light }} />
              ))}
            </div>
          </SUIScrollView>
        </div>
      </Section>

      <Section title="SUISectionTitle / SUIIntroductionRow / Skeleton / CircleProgress">
        <SUISectionTitle title="Tiêu đề mục" buttonTitle="Xem tất cả" showsLine />
        <SUIIntroductionRow image="ic_check_circle_filled" title="Giới thiệu" subTitle="Mô tả tính năng" />
        <Row>
          <SUICircleProgress progress={0.7} size={96} />
          <SUICircleProgress progress={0.1} size={64} />
        </Row>
        <SUISection state="loading">
          <div style={{ height: 48, borderRadius: 8, background: '#FFFFFF' }} />
        </SUISection>
      </Section>

      <Section title="SUIHighlightText / SUIHTMLText">
        <SUIHighlightText
          text="Giá gói cước là 100.000đ/tháng, xem chi tiết"
          highlights={[{ text: '100.000đ/tháng', color: SUIColor.Content.danger_default, weight: 'bold' }, { text: 'xem chi tiết', underline: true, action: () => {} }]} />
        <SUIHTMLText html="<p><b>Ưu đãi</b> <span style=&quot;color:#FF5040&quot;>hôm nay</span><br/>Giảm &quot;50%&quot;</p>" />
      </Section>
    </div>
  );
}

// SegmentedTabs tách riêng để showcase gọn; dùng trực tiếp SUISegmentedTabs từ thư viện.
import { SUISegmentedTabs } from '../src/index';
function SegmentedRow({ value, onChange }: { value: number; onChange: (i: number) => void }) {
  return <SUISegmentedTabs titles={['Cá nhân', 'Roaming', 'Quốc tế']} selection={value} onSelectionChange={onChange} />;
}
