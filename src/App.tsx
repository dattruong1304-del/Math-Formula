import { useState, useMemo, useEffect, useCallback } from 'react'
import {
  Search,
  BookOpen,
  GraduationCap,
  Star,
  CheckCircle,
  Copy,
  Menu,
  Moon,
  Sun,
  Clock,
  Calendar,
  HardDrive,
  Trash2,
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react'
import { InlineMath, BlockMath } from 'react-katex'
import 'katex/dist/katex.min.css'
import { useTheme } from './ThemeContext'

type Formula = {
  id: string
  grade: 10 | 11 | 12
  topic: string
  chapter: string
  name: string
  latex: string
  symbols: string
  when: string
  example: string
  casio?: string
  keywords: string[]
  verified: boolean
}

type HistoryItem = {
  id: string
  name: string
  grade: number
  topic: string
  chapter: string
  accessedAt: number
}

const FORMULAS: Formula[] = [
  { id: 'deriv-sin', grade: 12, topic: 'Đạo hàm', chapter: 'Ứng dụng đạo hàm', name: 'Đạo hàm của sin x', latex: '(\\sin x)\' = \\cos x', symbols: 'x là số thực (radian)', when: 'Khi đạo hàm hàm số lượng giác sin x', example: 'y = sin x ⇒ y\' = cos x', keywords: ['đạo hàm', 'sin', 'lượng giác'], verified: true },
  { id: 'deriv-cos', grade: 12, topic: 'Đạo hàm', chapter: 'Ứng dụng đạo hàm', name: 'Đạo hàm của cos x', latex: '(\\cos x)\' = -\\sin x', symbols: 'x ∈ R', when: 'Đạo hàm hàm số cos x', example: 'y = cos x ⇒ y\' = -sin x', keywords: ['đạo hàm', 'cos'], verified: true },
  { id: 'deriv-exp', grade: 12, topic: 'Đạo hàm', chapter: 'Ứng dụng đạo hàm', name: 'Đạo hàm của e^x', latex: '(e^x)\' = e^x', symbols: 'e là cơ số tự nhiên', when: 'Đạo hàm hàm mũ cơ sở e', example: 'y = e^x ⇒ y\' = e^x', keywords: ['đạo hàm', 'e^x', 'mũ'], verified: true },
  { id: 'deriv-ln', grade: 12, topic: 'Đạo hàm', chapter: 'Ứng dụng đạo hàm', name: 'Đạo hàm của ln x', latex: '(\\ln x)\' = \\frac{1}{x},\\ x>0', symbols: 'x>0', when: 'Đạo hàm logarit tự nhiên', example: 'y = ln x ⇒ y\' = 1/x', keywords: ['đạo hàm', 'ln', 'logarit'], verified: true },
  { id: 'int-exp', grade: 12, topic: 'Tích phân', chapter: 'Nguyên hàm và tích phân', name: 'Nguyên hàm của e^x', latex: '\\int e^x\\,dx = e^x + C', symbols: 'C là hằng số nguyên hàm', when: 'Tính nguyên hàm hàm mũ e^x', example: '\\int e^x dx = e^x + C', keywords: ['nguyên hàm', 'e^x', 'tích phân'], verified: true },
  { id: 'int-sin', grade: 12, topic: 'Tích phân', chapter: 'Nguyên hàm và tích phân', name: 'Nguyên hàm của sin x', latex: '\\int \\sin x\\,dx = -\\cos x + C', symbols: 'C hằng số', when: 'Tính nguyên hàm sin x', example: '\\int sin x dx = -cos x + C', keywords: ['nguyên hàm', 'sin'], verified: true },
  { id: 'vol-sphere', grade: 12, topic: 'Thể tích', chapter: 'Hình học không gian', name: 'Thể tích khối cầu', latex: 'V = \\frac{4}{3}\\pi R^3', symbols: 'R là bán kính khối cầu', when: 'Tính thể tích khối cầu', example: 'R=3 ⇒ V = 4/3·π·27 = 36π', keywords: ['thể tích', 'khối cầu', 'hình học'], verified: true },
  { id: 'dist-point-plane', grade: 12, topic: 'Khoảng cách', chapter: 'Tọa độ không gian Oxyz', name: 'Khoảng cách từ điểm đến mặt phẳng', latex: 'd(M, (P)) = \\frac{|am_1+bm_2+cm_3+d|}{\\sqrt{a^2+b^2+c^2}}', symbols: 'M(m1,m2,m3), (P): ax+by+cz+d=0', when: 'Tính khoảng cách từ điểm đến mặt phẳng trong Oxyz', example: 'M(1,2,3), P: x+y+z-6=0 ⇒ d=|1+2+3-6|/√3=0', keywords: ['khoảng cách', 'điểm', 'mặt phẳng', 'Oxyz'], verified: true },
  { id: 'gp-sum', grade: 11, topic: 'Cấp số nhân', chapter: 'Dãy số', name: 'Tổng n số hạng đầu cấp số nhân', latex: 'S_n = a_1\\frac{q^n-1}{q-1},\\ q\\neq 1', symbols: 'a1 số hạng đầu, q công bội', when: 'Tính tổng cấp số nhân', example: 'a1=2, q=3, n=4 ⇒ S4=2(3^4-1)/2=80', keywords: ['cấp số nhân', 'tổng', 'dãy số'], verified: true },
  { id: 'ap-nth', grade: 11, topic: 'Cấp số cộng', chapter: 'Dãy số', name: 'Số hạng thứ n cấp số cộng', latex: 'a_n = a_1 + (n-1)d', symbols: 'a1 số hạng đầu, d công sai', when: 'Tìm số hạng thứ n của CSC', example: 'a1=5, d=3, n=10 ⇒ a10=5+9·3=32', keywords: ['cấp số cộng', 'số hạng'], verified: true },
  { id: 'prob-basic', grade: 10, topic: 'Xác suất', chapter: 'Xác suất', name: 'Công thức xác suất cổ điển', latex: 'P(A)=\\frac{|A|}{|\\Omega|}', symbols: '|A| số kết quả thuận lợi, |Ω| tổng kết quả', when: 'Tính xác suất trong không gian hữu hạn đồng khả năng', example: 'Gieo xúc xắc, P(số chẵn)=3/6=1/2', keywords: ['xác suất', 'cổ điển'], verified: true },
  { id: 'quad-vertex', grade: 10, topic: 'Hàm số bậc hai', chapter: 'Hàm số và đồ thị', name: 'Tọa độ đỉnh parabol', latex: 'x_v = -\\frac{b}{2a},\\ y_v = -\\frac{\\Delta}{4a}', symbols: 'y=ax^2+bx+c, Δ=b^2-4ac', when: 'Tìm đỉnh đồ thị hàm bậc hai', example: 'y=x^2-4x+3 ⇒ x_v=2, y_v=-1', keywords: ['hàm bậc hai', 'đỉnh', 'parabol'], verified: true },
  { id: 'vec-dot', grade: 10, topic: 'Vectơ', chapter: 'Vectơ', name: 'Tích vô hướng vectơ', latex: '\\vec{a}\\cdot\\vec{b}=|\\vec{a}||\\vec{b}|\\cos\\alpha', symbols: 'α là góc giữa hai vectơ', when: 'Tính tích vô hướng', example: 'a=(1,2), b=(3,4): a·b=11', keywords: ['vectơ', 'tích vô hướng'], verified: true },
  { id: 'sq-sum', grade: 10, topic: 'Hằng đẳng thức', chapter: 'Đại số', name: '(a+b)^2', latex: '(a+b)^2=a^2+2ab+b^2', symbols: 'a,b số thực', when: 'Khai triển bình phương tổng', example: '(x+3)^2=x^2+6x+9', keywords: ['hằng đẳng thức', 'bình phương'], verified: true },
  { id: 'sq-diff', grade: 10, topic: 'Hằng đẳng thức', chapter: 'Đại số', name: '(a-b)^2', latex: '(a-b)^2=a^2-2ab+b^2', symbols: 'a,b số thực', when: 'Khai triển bình phương hiệu', example: '(x-2)^2=x^2-4x+4', keywords: ['hằng đẳng thức'], verified: true },
  { id: 'diff-sq', grade: 10, topic: 'Hằng đẳng thức', chapter: 'Đại số', name: 'a^2-b^2', latex: 'a^2-b^2=(a-b)(a+b)', symbols: 'a,b số thực', when: 'Phân tích hiệu hai bình phương', example: 'x^2-9=(x-3)(x+3)', keywords: ['hằng đẳng thức', 'hiệu bình phương'], verified: true },
  { id: 'cube-sum', grade: 10, topic: 'Hằng đẳng thức', chapter: 'Đại số', name: '(a+b)^3', latex: '(a+b)^3=a^3+3a^2b+3ab^2+b^3', symbols: 'a,b số thực', when: 'Khai triển lập phương tổng', example: '(x+1)^3=x^3+3x^2+3x+1', keywords: ['hằng đẳng thức', 'lập phương'], verified: true },
  { id: 'cube-diff', grade: 10, topic: 'Hằng đẳng thức', chapter: 'Đại số', name: '(a-b)^3', latex: '(a-b)^3=a^3-3a^2b+3ab^2-b^3', symbols: 'a,b số thực', when: 'Khai triển lập phương hiệu', example: '(x-1)^3=x^3-3x^2+3x-1', keywords: ['hằng đẳng thức'], verified: true },
  { id: 'sum-cubes', grade: 10, topic: 'Hằng đẳng thức', chapter: 'Đại số', name: 'a^3+b^3', latex: 'a^3+b^3=(a+b)(a^2-ab+b^2)', symbols: 'a,b số thực', when: 'Phân tích tổng hai lập phương', example: 'x^3+8=(x+2)(x^2-2x+4)', keywords: ['hằng đẳng thức'], verified: true },
  { id: 'diff-cubes', grade: 10, topic: 'Hằng đẳng thức', chapter: 'Đại số', name: 'a^3-b^3', latex: 'a^3-b^3=(a-b)(a^2+ab+b^2)', symbols: 'a,b số thực', when: 'Phân tích hiệu hai lập phương', example: 'x^3-27=(x-3)(x^2+3x+9)', keywords: ['hằng đẳng thức'], verified: true },
  { id: 'quad-formula', grade: 10, topic: 'Phương trình bậc hai', chapter: 'Phương trình', name: 'Nghiệm phương trình bậc hai', latex: 'x_{1,2}=\\frac{-b\\pm\\sqrt{\\Delta}}{2a},\\ \\Delta=b^2-4ac', symbols: 'ax^2+bx+c=0, a≠0', when: 'Giải phương trình bậc hai', example: 'x^2-5x+6=0 ⇒ x=2,x=3', keywords: ['phương trình', 'bậc hai', 'nghiệm'], verified: true },
  { id: 'vieta', grade: 10, topic: 'Phương trình bậc hai', chapter: 'Phương trình', name: 'Định lý Viète', latex: 'x_1+x_2=-\\frac{b}{a},\\ x_1x_2=\\frac{c}{a}', symbols: 'ax^2+bx+c=0', when: 'Tính tổng/tích nghiệm', example: 'x^2-5x+6=0: S=5, P=6', keywords: ['viète', 'nghiệm'], verified: true },
  { id: 'parabola-vertex', grade: 10, topic: 'Hàm số bậc hai', chapter: 'Hàm số', name: 'Đỉnh parabol', latex: 'I\\left(-\\frac{b}{2a},-\\frac{\\Delta}{4a}\\right)', symbols: 'y=ax^2+bx+c', when: 'Tìm đỉnh đồ thị hàm bậc hai', example: 'y=x^2-4x+3 ⇒ I(2,-1)', keywords: ['hàm bậc hai', 'đỉnh', 'parabol'], verified: true },
  { id: 'sin2', grade: 11, topic: 'Lượng giác', chapter: 'Lượng giác', name: 'sin 2x', latex: '\\sin 2x=2\\sin x\\cos x', symbols: 'x số thực', when: 'Biến đổi lượng giác', example: 'sin 2x = 2 sin x cos x', keywords: ['lượng giác', 'nhân đôi'], verified: true },
  { id: 'cos2', grade: 11, topic: 'Lượng giác', chapter: 'Lượng giác', name: 'cos 2x', latex: '\\cos 2x=\\cos^2 x-\\sin^2 x=2\\cos^2 x-1=1-2\\sin^2 x', symbols: 'x số thực', when: 'Biến đổi lượng giác', example: 'cos 2x = 1-2 sin^2 x', keywords: ['lượng giác', 'nhân đôi'], verified: true },
  { id: 'sin-add', grade: 11, topic: 'Lượng giác', chapter: 'Lượng giác', name: 'sin(a+b)', latex: '\\sin(a+b)=\\sin a\\cos b+\\cos a\\sin b', symbols: 'a,b số thực', when: 'Công thức cộng', example: 'sin(α+β)', keywords: ['lượng giác', 'công thức cộng'], verified: true },
  { id: 'cos-add', grade: 11, topic: 'Lượng giác', chapter: 'Lượng giác', name: 'cos(a+b)', latex: '\\cos(a+b)=\\cos a\\cos b-\\sin a\\sin b', symbols: 'a,b số thực', when: 'Công thức cộng', example: 'cos(α+β)', keywords: ['lượng giác', 'công thức cộng'], verified: true },
  { id: 'ap-sum', grade: 11, topic: 'Cấp số cộng', chapter: 'Dãy số', name: 'Tổng cấp số cộng', latex: 'S_n=\\frac{n}{2}(2u_1+(n-1)d)', symbols: 'u1 số hạng đầu, d công sai', when: 'Tính tổng n số hạng đầu CSC', example: 'u1=1,d=2,n=5 ⇒ S5=25', keywords: ['cấp số cộng', 'tổng'], verified: true },
  { id: 'gp-nth', grade: 11, topic: 'Cấp số nhân', chapter: 'Dãy số', name: 'Số hạng thứ n CSR', latex: 'u_n=u_1 q^{n-1}', symbols: 'u1 số hạng đầu, q công bội', when: 'Tìm số hạng thứ n CSR', example: 'u1=2,q=3,n=4 ⇒ u4=54', keywords: ['cấp số nhân', 'số hạng'], verified: true },
  { id: 'gp-sum-finite', grade: 11, topic: 'Cấp số nhân', chapter: 'Dãy số', name: 'Tổng cấp số nhân', latex: 'S_n=u_1\\frac{1-q^n}{1-q},\\ q\\neq 1', symbols: 'u1,q,n', when: 'Tính tổng CSR hữu hạn', example: 'u1=2,q=3,n=4 ⇒ S4=80', keywords: ['cấp số nhân', 'tổng'], verified: true },
  { id: 'comb', grade: 11, topic: 'Tổ hợp', chapter: 'Xác suất', name: 'Tổ hợp C(n,k)', latex: 'C_n^k=\\frac{n!}{k!(n-k)!}', symbols: 'n,k nguyên không âm', when: 'Đếm số cách chọn k phần tử', example: 'C_5^2=10', keywords: ['tổ hợp', 'đếm'], verified: true },
  { id: 'perm', grade: 11, topic: 'Hoán vị', chapter: 'Xác suất', name: 'Hoán vị P_n', latex: 'P_n=n!', symbols: 'n phần tử phân biệt', when: 'Đếm số cách sắp xếp', example: 'P_3=6', keywords: ['hoán vị'], verified: true },
  { id: 'binomial', grade: 11, topic: 'Nhị thức Newton', chapter: 'Xác suất', name: 'Nhị thức Newton', latex: '(a+b)^n=\\sum_{k=0}^{n} C_n^k a^{n-k}b^k', symbols: 'n nguyên không âm', when: 'Khai triển lũy thừa tổng', example: '(a+b)^2=a^2+2ab+b^2', keywords: ['nhị thức', 'newton'], verified: true },
  { id: 'dist-point-line', grade: 10, topic: 'Khoảng cách', chapter: 'Tọa độ', name: 'Khoảng cách điểm đến đường thẳng', latex: 'd(M,\\Delta)=\\frac{|am_1+bm_2+c|}{\\sqrt{a^2+b^2}}', symbols: 'Đường thẳng ax+by+c=0, M(m1,m2)', when: 'Tính khoảng cách trong mặt phẳng', example: 'd từ (1,2) đến x+y-3=0 = 0', keywords: ['khoảng cách', 'điểm', 'đường thẳng'], verified: true },
  { id: 'circle-eq', grade: 10, topic: 'Đường tròn', chapter: 'Tọa độ', name: 'Phương trình đường tròn', latex: '(x-a)^2+(y-b)^2=R^2', symbols: 'Tâm I(a,b), bán kính R', when: 'Viết phương trình đường tròn', example: 'Tâm (0,0), R=5: x^2+y^2=25', keywords: ['đường tròn', 'phương trình'], verified: true },
  { id: 'sphere-vol', grade: 12, topic: 'Thể tích', chapter: 'Hình học không gian', name: 'Thể tích khối cầu', latex: 'V=\\frac{4}{3}\\pi R^3', symbols: 'R bán kính', when: 'Tính thể tích khối cầu', example: 'R=3 ⇒ V=36π', keywords: ['thể tích', 'khối cầu'], verified: true },
  { id: 'sphere-area', grade: 12, topic: 'Diện tích', chapter: 'Hình học không gian', name: 'Diện tích mặt cầu', latex: 'S=4\\pi R^2', symbols: 'R bán kính', when: 'Tính diện tích mặt cầu', example: 'R=2 ⇒ S=16π', keywords: ['diện tích', 'mặt cầu'], verified: true },
  { id: 'cone-vol', grade: 12, topic: 'Thể tích', chapter: 'Hình học không gian', name: 'Thể tích hình nón', latex: 'V=\\frac{1}{3}\\pi r^2 h', symbols: 'r bán kính đáy, h chiều cao', when: 'Tính thể tích hình nón', example: 'r=3,h=4 ⇒ V=12π', keywords: ['thể tích', 'hình nón'], verified: true },
  { id: 'cylinder-vol', grade: 12, topic: 'Thể tích', chapter: 'Hình học không gian', name: 'Thể tích hình trụ', latex: 'V=\\pi r^2 h', symbols: 'r bán kính đáy, h chiều cao', when: 'Tính thể tích hình trụ', example: 'r=2,h=5 ⇒ V=20π', keywords: ['thể tích', 'hình trụ'], verified: true },
  { id: 'pyramid-vol', grade: 12, topic: 'Thể tích', chapter: 'Hình học không gian', name: 'Thể tích hình chóp', latex: 'V=\\frac{1}{3}Bh', symbols: 'B diện tích đáy, h chiều cao', when: 'Tính thể tích hình chóp', example: 'B=9,h=4 ⇒ V=12', keywords: ['thể tích', 'hình chóp'], verified: true },
  { id: 'prism-vol', grade: 12, topic: 'Thể tích', chapter: 'Hình học không gian', name: 'Thể tích lăng trụ', latex: 'V=Bh', symbols: 'B diện tích đáy, h chiều cao', when: 'Tính thể tích lăng trụ', example: 'B=6,h=3 ⇒ V=18', keywords: ['thể tích', 'lăng trụ'], verified: true },
  { id: 'dist-point-plane3d', grade: 12, topic: 'Khoảng cách', chapter: 'Tọa độ không gian', name: 'Khoảng cách điểm đến mặt phẳng Oxyz', latex: 'd=\\frac{|Ax_0+By_0+Cz_0+D|}{\\sqrt{A^2+B^2+C^2}}', symbols: 'M(x0,y0,z0), mặt phẳng Ax+By+Cz+D=0', when: 'Tính khoảng cách trong không gian', example: 'd từ (0,0,0) đến x+y+z-3=0 = √3', keywords: ['khoảng cách', 'mặt phẳng', 'Oxyz'], verified: true },
  { id: 'sphere-eq', grade: 12, topic: 'Mặt cầu', chapter: 'Tọa độ không gian', name: 'Phương trình mặt cầu', latex: '(x-a)^2+(y-b)^2+(z-c)^2=R^2', symbols: 'Tâm I(a,b,c), bán kính R', when: 'Viết phương trình mặt cầu', example: 'Tâm (1,2,3), R=4', keywords: ['mặt cầu', 'phương trình'], verified: true },
  { id: 'dot-product3d', grade: 12, topic: 'Vectơ', chapter: 'Vectơ không gian', name: 'Tích vô hướng trong không gian', latex: '\\vec u\\cdot\\vec v=a_1b_1+a_2b_2+a_3b_3', symbols: 'u=(a1,a2,a3), v=(b1,b2,b3)', when: 'Tính tích vô hướng 3D', example: '(1,2,3)·(4,5,6)=32', keywords: ['vectơ', 'tích vô hướng', 'không gian'], verified: true },
  { id: 'norm3d', grade: 12, topic: 'Vectơ', chapter: 'Vectơ không gian', name: 'Độ dài vectơ trong không gian', latex: '|\\vec u|=\\sqrt{a_1^2+a_2^2+a_3^2}', symbols: 'u=(a1,a2,a3)', when: 'Tính độ dài vectơ', example: '|(3,4,0)|=5', keywords: ['vectơ', 'độ dài'], verified: true },
  { id: 'dist-3d', grade: 12, topic: 'Khoảng cách', chapter: 'Tọa độ không gian', name: 'Khoảng cách hai điểm Oxyz', latex: 'AB=\\sqrt{(x_B-x_A)^2+(y_B-y_A)^2+(z_B-z_A)^2}', symbols: 'A(xA,yA,zA), B(xB,yB,zB)', when: 'Tính khoảng cách giữa hai điểm', example: 'A(0,0,0),B(1,2,2) ⇒ AB=3', keywords: ['khoảng cách', 'Oxyz'], verified: true },
  { id: 'tangent-line', grade: 12, topic: 'Tiếp tuyến', chapter: 'Ứng dụng đạo hàm', name: 'Phương trình tiếp tuyến', latex: 'y=f\'(x_0)(x-x_0)+f(x_0)', symbols: 'f khả vi tại x0', when: 'Viết phương trình tiếp tuyến đồ thị', example: 'f(x)=x^2 tại x0=1: y=2x-1', keywords: ['tiếp tuyến', 'đạo hàm'], verified: true },
  { id: 'compound-interest', grade: 12, topic: 'Lãi kép', chapter: 'Toán thực tế', name: 'Lãi kép', latex: 'A=P\\left(1+\\frac{r}{m}\\right)^{mt}', symbols: 'P gốc, r lãi suất năm, m số kỳ/năm, t năm', when: 'Tính số tiền sau t năm', example: 'P=1000,r=0.1,m=1,t=2 ⇒ A=1210', keywords: ['lãi kép', 'tài chính'], verified: true },
  { id: 'growth', grade: 12, topic: 'Tăng trưởng', chapter: 'Toán thực tế', name: 'Tăng trưởng theo tỷ lệ', latex: 'N_n=N_0(1+r)^n', symbols: 'N0 ban đầu, r tỷ lệ, n kỳ', when: 'Mô hình tăng trưởng', example: 'N0=100,r=0.05,n=2 ⇒ 110.25', keywords: ['tăng trưởng', 'mô hình'], verified: true },
  { id: 'mean', grade: 12, topic: 'Thống kê', chapter: 'Thống kê', name: 'Số trung bình', latex: '\\bar x=\\frac{x_1+\\cdots+x_n}{n}', symbols: 'x_i dữ liệu', when: 'Tính giá trị trung bình', example: '(2,4,6) ⇒ 4', keywords: ['thống kê', 'trung bình'], verified: true },
  { id: 'variance', grade: 12, topic: 'Thống kê', chapter: 'Thống kê', name: 'Phương sai', latex: 's^2=\\frac{1}{n}\\sum_{i=1}^n (x_i-\\bar x)^2', symbols: 'x_i dữ liệu', when: 'Đo độ phân tán', example: '(2,4,6): s^2=8/3', keywords: ['thống kê', 'phương sai'], verified: true },
  { id: 'std-dev', grade: 12, topic: 'Thống kê', chapter: 'Thống kê', name: 'Độ lệch chuẩn', latex: 's=\\sqrt{s^2}', symbols: 's^2 phương sai', when: 'Đo độ phân tán', example: 's=√(8/3)', keywords: ['thống kê', 'độ lệch chuẩn'], verified: true },
  { id: 'limit-basic', grade: 12, topic: 'Giới hạn', chapter: 'Giới hạn hàm số', name: 'Giới hạn cơ bản', latex: '\\lim_{x\\to a} f(x) = L', symbols: 'x tiến về a', when: 'Tính giá trị gần nhất của hàm số khi x tiến đến a', example: 'lim x→3 (2x+1) = 7', keywords: ['giới hạn', 'lim', 'x tiến đến'], verified: true },
  { id: 'limit-inf', grade: 12, topic: 'Giới hạn', chapter: 'Giới hạn hàm số', name: 'Giới hạn vô cùng', latex: '\\lim_{x\\to \\infty} \\frac{a_nx^n+\\cdots}{b_mx^m+\\cdots} = \\begin{cases} 0 & n<m \\\\ \\frac{a_n}{b_m} & n=m \\\\ \\pm\\infty & n>m \\end{cases}', symbols: 'n,m bậc của tử số và mẫu số', when: 'Tính giá trị gần nhất của hàm phân thức khi x tiến về vô cùng', example: 'lim x→∞ (3x^2+1)/(2x^2-5) = 3/2', keywords: ['giới hạn', 'vô cùng', 'phân thức'], verified: true },
  { id: 'sample-stats', grade: 12, topic: 'Thống kê', chapter: 'Mẫu số liệu', name: 'Trung bình mẫu và phương sai mẫu', latex: '\\bar x = \\frac{1}{n}\\sum_{i=1}^n x_i,\\\\ s^2 = \\frac{1}{n-1}\\sum_{i=1}^n (x_i-\\bar x)^2', symbols: 'x_i dữ liệu mẫu, n kích thước mẫu', when: 'Ước lượng đặc trưng từ mẫu số liệu', example: 'Mẫu (2,4,6): x̄=4, s²=4', keywords: ['mẫu số liệu', 'thống kê', 'trung bình mẫu', 'phương sai mẫu'], verified: true },
  { id: 'heron', grade: 10, topic: 'Diện tích tam giác', chapter: 'Hình học', name: 'Công thức Heron', latex: 'S=\\sqrt{p(p-a)(p-b)(p-c)},\\ p=\\frac{a+b+c}{2}', symbols: 'a,b,c cạnh tam giác', when: 'Tính diện tích tam giác', example: 'cạnh 3,4,5 ⇒ S=6', keywords: ['heron', 'diện tích', 'tam giác'], verified: true },
  { id: 'law-cos', grade: 10, topic: 'Định lý cos', chapter: 'Hình học', name: 'Định lý cosin', latex: 'a^2=b^2+c^2-2bc\\cos A', symbols: 'a đối diện góc A', when: 'Tính cạnh/góc tam giác', example: 'a^2=b^2+c^2-2bc cos A', keywords: ['cosin', 'tam giác'], verified: true },
  { id: 'law-sin', grade: 10, topic: 'Định lý sin', chapter: 'Hình học', name: 'Định lý sin', latex: '\\frac{a}{\\sin A}=\\frac{b}{\\sin B}=\\frac{c}{\\sin C}=2R', symbols: 'R bán kính ngoại tiếp', when: 'Tính cạnh/góc tam giác', example: 'a/sin A = 2R', keywords: ['sin', 'tam giác'], verified: true },
  { id: 'circle-circ', grade: 10, topic: 'Đường tròn', chapter: 'Hình học', name: 'Chu vi đường tròn', latex: 'C=2\\pi R', symbols: 'R bán kính', when: 'Tính chu vi', example: 'R=3 ⇒ C=6π', keywords: ['đường tròn', 'chu vi'], verified: true },
  { id: 'circle-area', grade: 10, topic: 'Đường tròn', chapter: 'Hình học', name: 'Diện tích đường tròn', latex: 'S=\\pi R^2', symbols: 'R bán kính', when: 'Tính diện tích', example: 'R=2 ⇒ S=4π', keywords: ['đường tròn', 'diện tích'], verified: true },
  { id: 'limit-sin', grade: 12, topic: 'Giới hạn', chapter: 'Giải tích', name: 'Giới hạn sin x / x', latex: '\\lim_{x\\to 0}\\frac{\\sin x}{x}=1', symbols: 'x radian', when: 'Tính giới hạn lượng giác', example: 'lim sin x / x = 1', keywords: ['giới hạn', 'sin'], verified: true },
  { id: 'deriv-power', grade: 12, topic: 'Đạo hàm', chapter: 'Giải tích', name: 'Đạo hàm x^n', latex: '(x^n)\'=nx^{n-1}', symbols: 'n số thực', when: 'Đạo hàm hàm lũy thừa', example: '(x^3)\'=3x^2', keywords: ['đạo hàm', 'lũy thừa'], verified: true },
  { id: 'deriv-product', grade: 12, topic: 'Đạo hàm', chapter: 'Giải tích', name: 'Đạo hàm tích', latex: '(uv)\'=u\'v+uv\'', symbols: 'u,v khả vi', when: 'Đạo hàm tích hai hàm', example: '(x sin x)\'=sin x+x cos x', keywords: ['đạo hàm', 'tích'], verified: true },
  { id: 'deriv-quotient', grade: 12, topic: 'Đạo hàm', chapter: 'Giải tích', name: 'Đạo hàm thương', latex: '\\left(\\frac{u}{v}\\right)\'=\\frac{u\'v-uv\'}{v^2}', symbols: 'v≠0', when: 'Đạo hàm thương hai hàm', example: '(sin x / x)\'', keywords: ['đạo hàm', 'thương'], verified: true },
  { id: 'int-power', grade: 12, topic: 'Tích phân', chapter: 'Giải tích', name: 'Nguyên hàm x^n', latex: '\\int x^n\\,dx=\\frac{x^{n+1}}{n+1}+C,\\ n\\neq -1', symbols: 'n≠-1', when: 'Nguyên hàm lũy thừa', example: '∫x^2 dx=x^3/3+C', keywords: ['nguyên hàm', 'lũy thừa'], verified: true },
  { id: 'int-parts', grade: 12, topic: 'Tích phân', chapter: 'Giải tích', name: 'Tích phân từng phần', latex: '\\int u\\,dv=uv-\\int v\\,du', symbols: 'u,v khả vi', when: 'Tính tích phân phức tạp', example: '∫x e^x dx = x e^x - e^x + C', keywords: ['tích phân', 'từng phần'], verified: true },
  { id: 'area-between', grade: 12, topic: 'Tích phân', chapter: 'Giải tích', name: 'Diện tích giữa hai đồ thị', latex: 'S=\\int_a^b |f(x)-g(x)|\\,dx', symbols: 'f,g liên tục trên [a,b]', when: 'Tính diện tích giữa hai đường cong', example: 'S=∫|f-g| dx', keywords: ['diện tích', 'tích phân'], verified: true },
  { id: 'vol-revolution', grade: 12, topic: 'Tích phân', chapter: 'Giải tích', name: 'Thể tích khối tròn xoay', latex: 'V=\\pi\\int_a^b [f(x)]^2\\,dx', symbols: 'f(x)≥0 trên [a,b]', when: 'Tính thể tích quay quanh Ox', example: 'V=π∫f^2 dx', keywords: ['thể tích', 'tròn xoay'], verified: true },
  { id: 'log-sum', grade: 12, topic: 'Logarit', chapter: 'Mũ và logarit', name: 'log_a(xy)', latex: '\\log_a(xy)=\\log_a x+\\log_a y', symbols: 'a>0,a≠1,x,y>0', when: 'Biến đổi logarit', example: 'log_2(8·4)=log_2 8+log_2 4', keywords: ['logarit', 'biến đổi'], verified: true },
  { id: 'log-quot', grade: 12, topic: 'Logarit', chapter: 'Mũ và logarit', name: 'log_a(x/y)', latex: '\\log_a\\frac{x}{y}=\\log_a x-\\log_a y', symbols: 'a>0,a≠1,x,y>0', when: 'Biến đổi logarit', example: 'log_2(8/4)=log_2 8-log_2 4', keywords: ['logarit'], verified: true },
  { id: 'log-power', grade: 12, topic: 'Logarit', chapter: 'Mũ và logarit', name: 'log_a(x^α)', latex: '\\log_a(x^\\alpha)=\\alpha\\log_a x', symbols: 'α số thực', when: 'Biến đổi logarit', example: 'log_2(x^3)=3 log_2 x', keywords: ['logarit'], verified: true },
  { id: 'seq-limit-c', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn dãy số', name: 'Giới hạn dãy số hằng', latex: '\\lim_{n\\to\\infty} c = c', symbols: 'c là hằng số', when: 'Giới hạn dãy số hằng số', example: 'lim 5 = 5', keywords: ['giới hạn', 'dãy số', 'hằng'], verified: true },
  { id: 'seq-limit-one-over-nk', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn dãy số', name: 'lim 1/n^k = 0', latex: '\\lim_{n\\to\\infty} \\frac{1}{n^k} = 0', symbols: 'k nguyên dương', when: 'Giới hạn dãy số đặc biệt', example: 'lim 1/n² = 0', keywords: ['giới hạn', 'dãy số'], verified: true },
  { id: 'seq-limit-qn-zero', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn dãy số', name: 'lim q^n = 0 (|q|<1)', latex: '\\lim_{n\\to\\infty} q^n = 0', symbols: '|q|<1', when: 'Giới hạn dãy số nhân', example: 'lim (1/2)^n = 0', keywords: ['giới hạn', 'dãy số', 'cấp số nhân'], verified: true },
  { id: 'seq-limit-qn-inf', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn dãy số', name: 'lim q^n = +∞ (q>1)', latex: '\\lim_{n\\to\\infty} q^n = +\\infty', symbols: 'q>1', when: 'Giới hạn dãy số nhân', example: 'lim 2^n = +∞', keywords: ['giới hạn', 'dãy số', 'cấp số nhân'], verified: true },
  { id: 'seq-limit-nk', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn dãy số', name: 'lim n^k = +∞', latex: '\\lim_{n\\to\\infty} n^k = +\\infty', symbols: 'k nguyên dương', when: 'Giới hạn dãy số lũy thừa', example: 'lim n³ = +∞', keywords: ['giới hạn', 'dãy số'], verified: true },
  { id: 'seq-limit-sum', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn dãy số', name: 'Giới hạn tổng hiệu dãy số', latex: '\\lim (u_n \\pm v_n) = a \\pm b', symbols: 'lim u_n=a, lim v_n=b', when: 'Tính giới hạn tổng/hiệu dãy số', example: 'lim (u_n + v_n) = a + b', keywords: ['giới hạn', 'dãy số', 'phép toán'], verified: true },
  { id: 'seq-limit-product', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn dãy số', name: 'Giới hạn tích dãy số', latex: '\\lim (u_n \\cdot v_n) = a \\cdot b', symbols: 'lim u_n=a, lim v_n=b', when: 'Tính giới hạn tích dãy số', example: '', keywords: ['giới hạn', 'dãy số', 'tích'], verified: true },
  { id: 'seq-limit-quotient', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn dãy số', name: 'Giới hạn thương dãy số', latex: '\\lim \\frac{u_n}{v_n} = \\frac{a}{b}', symbols: 'lim u_n=a, lim v_n=b \\neq 0', when: 'Tính giới hạn thương dãy số', example: '', keywords: ['giới hạn', 'dãy số', 'thương'], verified: true },
  { id: 'seq-limit-root', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn dãy số', name: 'Giới hạn căn dãy số', latex: '\\lim \\sqrt{u_n} = \\sqrt{a}', symbols: 'u_n \\ge 0', when: 'Tính giới hạn căn dãy số', example: '', keywords: ['giới hạn', 'dãy số', 'căn'], verified: true },
  { id: 'gp-sum-infinite', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn dãy số', name: 'Tổng cấp số nhân lùi vô hạn', latex: 'S = \\frac{u_1}{1-q}', symbols: '|q|<1', when: 'Tính tổng cấp số nhân vô hạn', example: 'u1=1, q=1/2 ⇒ S=2', keywords: ['cấp số nhân', 'vô hạn', 'tổng'], verified: true },
  { id: 'func-limit-basic', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn hàm số', name: 'Giới hạn cơ bản hàm số', latex: '\\lim_{x\\to x_0} c = c,\\\\ \\lim_{x\\to x_0} x = x_0', symbols: 'x tiến về x₀', when: 'Giới hạn cơ bản', example: '', keywords: ['giới hạn', 'hàm số'], verified: true },
  { id: 'func-limit-reciprocal-inf', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn hàm số', name: 'lim c/x^k = 0', latex: '\\lim_{x\\to \\pm\\infty} \\frac{c}{x^k} = 0', symbols: 'k nguyên dương', when: 'Giới hạn hàm số vô cùng', example: '', keywords: ['giới hạn', 'hàm số', 'vô cùng'], verified: true },
  { id: 'func-limit-xk-inf', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn hàm số', name: 'lim x^k = +∞', latex: '\\lim_{x\\to +\\infty} x^k = +\\infty', symbols: 'k nguyên dương', when: 'Giới hạn hàm số lũy thừa', example: '', keywords: ['giới hạn', 'hàm số'], verified: true },
  { id: 'func-limit-reciprocal-a', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn hàm số', name: 'Giới hạn 1/(x-a)', latex: '\\lim_{x\\to a^+} \\frac{1}{x-a} = +\\infty,\\\\ \\lim_{x\\to a^-} \\frac{1}{x-a} = -\\infty', symbols: 'x tiến về a', when: 'Giới hạn một bên', example: '', keywords: ['giới hạn', 'một bên', 'vô cùng'], verified: true },
  { id: 'limit-indeterminate', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn hàm số', name: 'Khử dạng vô định', latex: '0/0,\\\\ \\infty/\\infty,\\\\ \\infty - \\infty,\\\\ 0 \\cdot \\infty', symbols: 'dạng vô định', when: 'Cách khử dạng vô định', example: '0/0: phân tích nhân tử', keywords: ['giới hạn', 'vô định'], verified: true },
  { id: 'continuity', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn hàm số', name: 'Hàm số liên tục', latex: '\\lim_{x\\to x_0} f(x) = f(x_0)', symbols: 'f liên tục tại x₀', when: 'Điều kiện liên tục', example: '', keywords: ['liên tục', 'giới hạn'], verified: true },
  { id: 'ivt', grade: 11, topic: 'Giới hạn', chapter: 'Giới hạn hàm số', name: 'Định lý giá trị trung gian', latex: 'f(a)\\cdot f(b) < 0 \\Rightarrow \\exists c\\in(a,b): f(c)=0', symbols: 'f liên tục trên [a,b]', when: 'Chứng minh tồn tại nghiệm', example: '', keywords: ['định lý', 'nghiệm'], verified: true },
  { id: 'asymptote-horizontal', grade: 12, topic: 'Giới hạn', chapter: 'Tiệm cận', name: 'Tiệm cận ngang', latex: 'y = y_0 \\quad \\text{khi } \\lim_{x\\to \\pm\\infty} f(x) = y_0', symbols: 'y₀ hằng số', when: 'Vẽ đồ thị hàm số', example: '', keywords: ['tiếp cận', 'ngang', 'đồ thị'], verified: true },
  { id: 'asymptote-vertical', grade: 12, topic: 'Giới hạn', chapter: 'Tiệm cận', name: 'Tiệm cận đứng', latex: 'x = x_0 \\quad \\text{khi } f(x) \\to \\pm\\infty \\text{ khi } x \\to x_0^\\pm', symbols: 'x₀ là điểm discontinuity', when: 'Vẽ đồ thị hàm số', example: '', keywords: ['tiếp cận', 'đứng', 'đồ thị'], verified: true },
  { id: 'asymptote-oblique', grade: 12, topic: 'Giới hạn', chapter: 'Tiệm cận', name: 'Tiệm chuẩn xiên', latex: 'y = ax + b,\\\\ a = \\lim_{x\\to \\pm\\infty} \\frac{f(x)}{x},\\\\ b = \\lim_{x\\to \\pm\\infty} [f(x) - ax]', symbols: 'a \\neq 0', when: 'Tìm tiệm chuẩn xiên', example: '', keywords: ['tiếp chuẩn', 'xiên', 'đồ thị'], verified: true },
  { id: 'asymptote-rational', grade: 12, topic: 'Giới hạn', chapter: 'Tiệm cận', name: 'Tiệm chuẩn phân thức bậc nhất', latex: 'y = \\frac{ax+b}{cx+d} \\Rightarrow \\text{đứng } x = -\\frac{d}{c},\\\\ \\text{ngang } y = \\frac{a}{c}', symbols: 'c \\neq 0,\\\\ ad-bc \\neq 0', when: 'Tiệm chuẩn của phân thức tuyến tính', example: '', keywords: ['tiếp chuẩn', 'phân thức'], verified: true },
  { id: 'grouped-mean', grade: 11, topic: 'Thống kê', chapter: 'Mẫu số liệu ghép nhóm', name: 'Số trung bình mẫu số liệu ghép nhóm', latex: '\\bar x = \\frac{n_1x_1 + n_2x_2 + \\cdots + n_kx_k}{n}', symbols: 'n: cỡ mẫu, nᵢ: tần số, xᵢ: giá trị đại diện', when: 'Tính trung bình từ mẫu ghép nhóm', example: '', keywords: ['thống kê', 'mẫu số liệu', 'trung bình'], verified: true },
  { id: 'grouped-mode', grade: 11, topic: 'Thống kê', chapter: 'Mẫu số liệu ghép nhóm', name: 'Mốt mẫu số liệu ghép nhóm', latex: 'M_o = u + \\frac{n_m - n_{m-1}}{(n_m - n_{m-1}) + (n_m - n_{m+1})} \\cdot h', symbols: 'u: đầu mút trái nhóm mốt, nₘ: tần số nhóm mốt', when: 'Tính mốt từ mẫu ghép nhóm', example: '', keywords: ['thống kê', 'mẫu số liệu', 'mốt'], verified: true },
  { id: 'grouped-median', grade: 11, topic: 'Thống kê', chapter: 'Mẫu số liệu ghép nhóm', name: 'Trung vị mẫu số liệu ghép nhóm', latex: 'M_e = u + \\frac{\\frac{n}{2} - C}{n_m} \\cdot h', symbols: 'u: đầu mút trái nhóm chứa n/2, C: tổng tần số trước', when: 'Tính trung vị từ mẫu ghép nhóm', example: '', keywords: ['thống kê', 'mẫu số liệu', 'trung vị'], verified: true },
  { id: 'grouped-quartiles', grade: 11, topic: 'Thống kê', chapter: 'Mẫu số liệu ghép nhóm', name: 'Tứ phân vị', latex: 'Q_2 = M_e,\\\\ Q_1, Q_3: tính như trung vị thay n/2 bằng n/4 và 3n/4', symbols: 'Q₁, Q₃: tứ phân vị', when: 'Tính tứ phân vị từ mẫu ghép nhóm', example: '', keywords: ['thống kê', 'tứ phân vị'], verified: true },
  { id: 'grouped-range', grade: 12, topic: 'Thống kê', chapter: 'Mẫu số liệu ghép nhóm', name: 'Khoảng biến thiên', latex: 'R = \\text{đầu mút phải nhóm cuối} - \\text{đầu mút trái nhóm đầu}', symbols: 'hai nhóm có tần số khác 0', when: 'Đo độ phân tán', example: '', keywords: ['thống kê', 'khoảng biến thiên'], verified: true },
  { id: 'grouped-iqr', grade: 12, topic: 'Thống kê', chapter: 'Mẫu số liệu ghép nhóm', name: 'Khoảng tứ phân vị', latex: '\\Delta Q = Q_3 - Q_1', symbols: 'Q₁, Q₃: tứ phân vị', when: 'Đo độ phân tán', example: '', keywords: ['thống kê', 'tứ phân vị'], verified: true },
  { id: 'grouped-variance', grade: 12, topic: 'Thống kê', chapter: 'Mẫu số liệu ghép nhóm', name: 'Phương sai mẫu số liệu ghép nhóm', latex: 's^2 = \\frac{n_1(x_1-\\bar x)^2 + \\cdots + n_k(x_k-\\bar x)^2}{n}', symbols: 'xᵢ: giá trị đại diện, nᵢ: tần số', when: 'Đo độ phân tán mẫu ghép nhóm', example: '', keywords: ['thống kê', 'phương sai'], verified: true },
  { id: 'grouped-variance-fast', grade: 12, topic: 'Thống kê', chapter: 'Mẫu số liệu ghép nhóm', name: 'Phương sai (công thức bấm máy nhanh)', latex: 's^2 = \\frac{n_1x_1^2 + \\cdots + n_kx_k^2}{n} - \\bar x^2', symbols: 'x̄: số trung bình', when: 'Tính phương sai nhanh trên máy tính', example: '', keywords: ['thống kê', 'phương sai'], verified: true },
  { id: 'grouped-std-dev', grade: 12, topic: 'Thống kê', chapter: 'Mẫu số liệu ghép nhóm', name: 'Độ lệch chuẩn mẫu số liệu ghép nhóm', latex: 's = \\sqrt{s^2}', symbols: 's²: phương sai', when: 'Đo độ phân tán', example: '', keywords: ['thống kê', 'độ lệch chuẩn'], verified: true },
]

const GRADES: { label: string; value: number | null; color: string }[] = [
  { label: 'Tất cả', value: null, color: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600' },
  { label: 'Lớp 10', value: 10, color: 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100' },
  { label: 'Lớp 11', value: 11, color: 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100' },
  { label: 'Lớp 12', value: 12, color: 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100' },
]

/* ---------------- Custom hook: localStorage sets ---------------- */
function useStorageSet(key: string) {
  const [value, setValue] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(key) || '[]'))
    } catch {
      return new Set()
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify([...value]))
    } catch {}
  }, [key, value])

  const toggle = useCallback((id: string) => {
    setValue((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }, [])

  const clear = useCallback(() => {
    setValue(new Set())
  }, [])

  const remove = useCallback((id: string) => {
    setValue((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }, [])

  return { value, toggle, clear, remove }
}

/* ---------------- Custom hook: history list ---------------- */
function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('history') || '[]')
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('history', JSON.stringify(history))
    } catch {}
  }, [history])

  const add = useCallback((f: Formula) => {
    setHistory((prev) => {
      const filtered = prev.filter((h) => h.id !== f.id)
      const item: HistoryItem = {
        id: f.id,
        name: f.name,
        grade: f.grade,
        topic: f.topic,
        chapter: f.chapter,
        accessedAt: Date.now(),
      }
      return [item, ...filtered].slice(0, 50)
    })
  }, [])

  const remove = useCallback((id: string) => {
    setHistory((prev) => prev.filter((h) => h.id !== id))
  }, [])

  const clear = useCallback(() => {
    setHistory([])
  }, [])

  return { history, add, remove, clear }
}

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const dark = theme === 'dark'

  const [query, setQuery] = useState('')
  const [grade, setGrade] = useState<number | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches,
  )
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('sidebar-collapsed') === 'true'
    } catch {
      return false
    }
  })
  const [view, setView] = useState<'formulas' | 'favorites' | 'learned' | 'recent' | 'detail'>('formulas')
  const [detailFormula, setDetailFormula] = useState<Formula | null>(null)

  const { value: favorites, toggle: toggleFav } = useStorageSet('fav')
  const { value: learned, toggle: toggleLearned } = useStorageSet('learned')
  const { history, add: addHistory, remove: removeHistory, clear: clearHistory } = useHistory()

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches)
    media.addEventListener('change', handler)
    setIsDesktop(media.matches)
    return () => media.removeEventListener('change', handler)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('sidebar-collapsed', String(sidebarCollapsed))
    } catch {}
  }, [sidebarCollapsed])

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    const handler = () => {
      const desktop = media.matches
      setIsDesktop(desktop)
      setSidebarOpen(desktop ? false : true)
    }
    media.addEventListener('change', handler)
    handler()
    return () => media.removeEventListener('change', handler)
  }, [])

  const toggleSidebar = () => {
    if (isDesktop) setSidebarCollapsed((v) => !v)
    else setSidebarOpen((v) => !v)
  }

  const closeSidebar = () => {
    if (!isDesktop) setSidebarOpen(false)
  }

  const selectView = (v: 'favorites' | 'learned' | 'recent') => {
    setView(v)
    setDetailFormula(null)
    closeSidebar()
  }

  const selectGrade = (g: number | null) => {
    setGrade(g)
    setView('formulas')
    setDetailFormula(null)
    closeSidebar()
  }

  const [currentTime, setCurrentTime] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = FORMULAS.filter((f) => {
      if (grade && f.grade !== grade) return false
      if (!q) return true
      return (
        f.name.toLowerCase().includes(q) ||
        f.topic.toLowerCase().includes(q) ||
        f.chapter.toLowerCase().includes(q) ||
        f.keywords.some((k) => k.toLowerCase().includes(q)) ||
        f.latex.toLowerCase().includes(q) ||
        f.symbols.toLowerCase().includes(q) ||
        f.when.toLowerCase().includes(q)
      )
    })
    return list
  }, [query, grade])

  const openFormula = useCallback((f: Formula) => {
    addHistory(f)
    setDetailFormula(f)
    setView('detail')
  }, [addHistory])

  const copyLatex = useCallback((latex: string) => {
    navigator.clipboard.writeText(latex)
  }, [])

  const isFav = (id: string) => favorites.has(id)
  const isLearned = (id: string) => learned.has(id)

  return (
      <div className="min-h-screen flex flex-col transition-colors duration-300 overflow-x-hidden" data-theme={theme}>
        {/* Sidebar - fixed on mobile (drawer), static-width on desktop (in flow) */}
        <nav
          aria-label="Sidebar"
          className={`fixed left-0 top-0 z-50 h-screen border-r border-[var(--border)] shadow-lg bg-[var(--surface)] overflow-y-auto transition-[width,transform] duration-300 ease-out ${
            isDesktop ? 'lg:translate-x-0' : sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } ${
            isDesktop
              ? sidebarCollapsed ? 'lg:w-[72px]' : 'lg:w-[280px]'
              : 'w-[280px]'
          }`}
        >
          <div className={`flex items-center gap-2 border-b border-[var(--border)] pb-4 mb-2 pt-2 ${sidebarCollapsed ? 'px-2 justify-center' : 'px-4'}`}>
            <BookOpen size={26} className="flex-shrink-0 text-primary-600 dark:text-primary-400" />
            {!sidebarCollapsed && (
              <span className="font-bold text-lg tracking-tight text-[var(--text)]">MathFormula</span>
            )}
          </div>

          {isDesktop && (
            <button
              onClick={toggleSidebar}
              className="absolute top-2 right-2 z-10 p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--text)] hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              title={sidebarCollapsed ? 'Mở rộng sidebar' : 'Thu gọn sidebar'}
              aria-label={sidebarCollapsed ? 'Mở rộng sidebar' : 'Thu gọn sidebar'}
            >
              {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>
          )}

          {!isDesktop && sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-3 right-3 z-10 p-2 rounded-lg text-[var(--muted)] hover:text-[var(--text)] hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              aria-label="Đóng sidebar"
            >
              <X size={20} />
            </button>
          )}

          {isDesktop && (
            <>
              <div className="p-2 space-y-1">
                <div className="text-xs font-semibold text-[var(--muted)] uppercase px-3 mb-2">Lớp</div>
                {GRADES.map((g) => (
                  <button
                    key={String(g.value)}
                    onClick={() => selectGrade(g.value)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                      sidebarCollapsed ? 'justify-center px-0' : ''
                    } ${grade === g.value ? 'bg-primary-600 text-white shadow' : g.color}`}
                    title={sidebarCollapsed ? g.label : undefined}
                  >
                    <GraduationCap size={16} className="flex-shrink-0" />
                    {!sidebarCollapsed && <span className="truncate">{g.label}</span>}
                  </button>
                ))}
              </div>

              <div className="p-2 space-y-1 mt-6">
                <div className="text-xs font-semibold text-[var(--muted)] uppercase px-3 mb-2">Lưu trữ</div>
                <button
                  onClick={() => selectView('favorites')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                    sidebarCollapsed ? 'justify-center px-0' : ''
                  } ${
                    view === 'favorites' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-[var(--text)] hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                  title={sidebarCollapsed ? 'Yêu thích' : undefined}
                >
                  <HardDrive size={16} className="flex-shrink-0" />
                  {!sidebarCollapsed && <>Yêu thích <span className="ml-auto text-xs text-[var(--muted)]">({favorites.size})</span></>}
                </button>
                <button
                  onClick={() => selectView('learned')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                    sidebarCollapsed ? 'justify-center px-0' : ''
                  } ${
                    view === 'learned' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-[var(--text)] hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                  title={sidebarCollapsed ? 'Đã học' : undefined}
                >
                  <CheckCircle size={16} className="flex-shrink-0" />
                  {!sidebarCollapsed && <>Đã học <span className="ml-auto text-xs text-[var(--muted)]">({learned.size})</span></>}
                </button>
                <button
                  onClick={() => selectView('recent')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                    sidebarCollapsed ? 'justify-center px-0' : ''
                  } ${
                    view === 'recent' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-[var(--text)] hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                  title={sidebarCollapsed ? 'Gần đây' : undefined}
                >
                  <Clock size={16} className="flex-shrink-0" />
                  {!sidebarCollapsed && <>Gần đây <span className="ml-auto text-xs text-[var(--muted)]">({history.length})</span></>}
                </button>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[var(--border)] bg-[var(--surface)]">
                <button
                  onClick={toggleTheme}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                    sidebarCollapsed ? 'justify-center px-0' : ''
                  }`}
                  title={sidebarCollapsed ? (dark ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối') : undefined}
                >
                  {dark ? <Sun size={16} /> : <Moon size={16} />}
                  {!sidebarCollapsed && (dark ? 'Sáng' : 'Tối')}
                </button>
              </div>
            </>
          )}

          {!isDesktop && sidebarOpen && (
            <div className="p-2 space-y-1 mt-2">
              <div className="text-xs font-semibold text-[var(--muted)] uppercase px-3 mb-2">Lớp</div>
              {GRADES.map((g) => (
                <button
                  key={String(g.value)}
                  onClick={() => selectGrade(g.value)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    grade === g.value ? 'bg-primary-600 text-white shadow' : g.color
                  }`}
                >
                  <GraduationCap size={16} className="flex-shrink-0" />
                  {g.label}
                </button>
              ))}
              <div className="text-xs font-semibold text-[var(--muted)] uppercase px-3 mt-4 mb-2">Lưu trữ</div>
              <button
                onClick={() => selectView('favorites')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                  view === 'favorites' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-[var(--text)] hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <HardDrive size={16} /> Yêu thích <span className="ml-auto text-xs text-[var(--muted)]">({favorites.size})</span>
              </button>
              <button
                onClick={() => selectView('learned')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                  view === 'learned' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-[var(--text)] hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <CheckCircle size={16} /> Đã học <span className="ml-auto text-xs text-[var(--muted)]">({learned.size})</span>
              </button>
              <button
                onClick={() => selectView('recent')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                  view === 'recent' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-[var(--text)] hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Clock size={16} /> Gần đây <span className="ml-auto text-xs text-[var(--muted)]">({history.length})</span>
              </button>
              <div className="mt-2 pt-2 border-t border-[var(--border)]">
                <button
                  onClick={toggleTheme}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition"
                >
                  {dark ? <Sun size={16} /> : <Moon size={16} />}
                  {dark ? 'Sáng' : 'Tối'}
                </button>
              </div>
            </div>
          )}
        </nav>

        {/* Overlay for mobile sidebar */}
        {!isDesktop && sidebarOpen && (
          <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        )}

        <main className={`relative z-10 flex-1 transition-[padding] duration-300 ease-out min-h-screen bg-[var(--bg)] p-4 lg:p-6 ${isDesktop ? (sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[280px]') : ''}`}>
          {/* Back button for detail view on mobile */}
          {view === 'detail' && !isDesktop && (
            <button
              onClick={() => { setView('formulas'); setDetailFormula(null) }}
              className="mb-2 p-2 text-[var(--muted)] hover:text-[var(--text)]"
            >
              <ArrowLeft size={20} /> Về danh sách
            </button>
          )}

          {!isDesktop && (
            <button
              onClick={() => setSidebarOpen(true)}
              className="mb-2 inline-flex items-center gap-2 p-2 rounded-lg text-[var(--muted)] hover:text-[var(--text)] hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              aria-label="Mở sidebar"
            >
              <Menu size={20} />
            </button>
          )}

          {/* Date/time bar */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-1">
              <Calendar size={16} className="text-[var(--muted)]" />
              <Clock size={16} className="text-[var(--muted)]" />
              <span className="text-xs font-medium text-[var(--text)]">Chào mừng bạn đến với MathFormula</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-sm font-medium text-[var(--text)]">
                {currentTime.toLocaleDateString('vi-VN', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  timeZone: 'Asia/Ho_Chi_Minh',
                })}
              </span>
              <span className="text-sm font-mono font-semibold text-primary-600 dark:text-primary-400">
                {currentTime.toLocaleTimeString('vi-VN', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                  timeZone: 'Asia/Ho_Chi_Minh',
                  hour12: false,
                })}
              </span>
            </div>
          </div>

          {/* Detail view */}
          {view === 'detail' && detailFormula && (
            <div className="max-w-3xl mx-auto">
              <button
                onClick={() => { setView('formulas'); setDetailFormula(null) }}
                className="mb-4 inline-flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300"
              >
                <ArrowLeft size={18} /> Quay lại danh sách
              </button>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 mb-6">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 px-2 py-0.5 rounded">
                      Lớp {detailFormula.grade} · {detailFormula.chapter}
                    </span>
                    <h1 className="text-2xl font-bold text-[var(--text)] mt-1 leading-tight">{detailFormula.name}</h1>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => toggleFav(detailFormula.id)}
                      className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition text-gray-400"
                      title="Yêu thích"
                    >
                      {isFav(detailFormula.id) ? (
                        <Star className="text-yellow-500 fill-yellow-500" size={20} />
                      ) : (
                        <Star size={20} />
                      )}
                    </button>
                    <button
                      onClick={() => toggleLearned(detailFormula.id)}
                      className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition text-gray-400"
                      title="Đã học"
                    >
                      {isLearned(detailFormula.id) ? (
                        <CheckCircle className="text-emerald-500 fill-emerald-500" size={20} />
                      ) : (
                        <CheckCircle size={20} />
                      )}
                    </button>
                    <button
                      onClick={() => copyLatex(detailFormula.latex)}
                      className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition text-gray-400"
                      title="Copy LaTeX"
                    >
                      <Copy size={20} />
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto my-4 katex-block">
                  <BlockMath math={detailFormula.latex} />
                </div>
                <p className="text-sm text-[var(--muted)] mb-2"><strong>Ký hiệu:</strong> {detailFormula.symbols}</p>
                <p className="text-sm text-[var(--muted)] mb-2"><strong>Khi dùng:</strong> {detailFormula.when}</p>
                <p className="text-sm text-[var(--muted)] mb-3"><strong>Ví dụ:</strong> <span className="katex-inline"><InlineMath math={detailFormula.example} /></span></p>
                {detailFormula.verified && (
                  <span className="text-[10px] text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded inline-block">
                    ✓ Đã kiểm chứng
                  </span>
                )}
                {detailFormula.casio && (
                  <div className="mt-4 p-3 rounded-lg border border-[var(--border)] bg-[var(--bg)]">
                    <p className="text-xs font-semibold text-[var(--muted)] mb-1 uppercase">Casio fx-580VN X</p>
                    <p className="text-sm text-[var(--text)] whitespace-pre-wrap">{detailFormula.casio}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* List views: favorites, learned, recent */}
          {(view === 'favorites' || view === 'learned' || view === 'recent') && detailFormula === null && (
            <div>
              <h2 className="text-xl font-bold text-[var(--text)] mb-4">
                {view === 'favorites' ? 'Yêu thích' : view === 'learned' ? 'Đã học' : 'Gần đây'}
              </h2>
              {(() => {
                let ids: string[]
                if (view === 'favorites') ids = [...favorites]
                else if (view === 'learned') ids = [...learned]
                else ids = history.map((h) => h.id)

                const items = ids
                  .map((id) => FORMULAS.find((f) => f.id === id))
                  .filter(Boolean) as Formula[]

                if (items.length === 0) {
                  return (
                    <div className="text-center py-20">
                      <HardDrive size={48} className="mx-auto mb-3 text-gray-400 dark:text-gray-500" />
                      <p className="text-[var(--muted)] text-sm">Chưa có công thức nào.</p>
                    </div>
                  )
                }

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {items.map((f) => (
                      <div
                        key={f.id}
                        className="group bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 px-2 py-0.5 rounded">
                              Lớp {f.grade} · {f.chapter}
                            </span>
                            <h2 className="text-base font-bold text-[var(--text)] mt-1 leading-tight" onClick={() => openFormula(f)} style={{ cursor: 'pointer' }}>{f.name}</h2>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleFav(f.id) }}
                              className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition text-gray-400"
                              title="Yêu thích"
                            >
                              {favorites.has(f.id) ? (
                                <Star className="text-yellow-500 fill-yellow-500" size={18} />
                              ) : (
                                <Star size={18} />
                              )}
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleLearned(f.id) }}
                              className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition text-gray-400"
                              title="Đã học"
                            >
                              {learned.has(f.id) ? (
                                <CheckCircle className="text-emerald-500 fill-emerald-500" size={18} />
                              ) : (
                                <CheckCircle size={18} />
                              )}
                            </button>
                            {view === 'recent' && (
                              <button
                                onClick={(e) => { e.stopPropagation(); removeHistory(f.id) }}
                                className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition text-red-500 dark:text-red-400"
                                title="Xóa khỏi lịch sử"
                              >
                                <Trash2 size={18} />
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="overflow-x-auto my-3 katex-block">
                          <BlockMath math={f.latex} />
                        </div>
                        <p className="text-xs text-[var(--muted)] mb-2"><strong>Ký hiệu:</strong> {f.symbols}</p>
                        <p className="text-xs text-[var(--muted)] mb-2"><strong>Khi dùng:</strong> {f.when}</p>
                        <p className="text-xs text-[var(--muted)] mb-3 inline"><strong>Ví dụ:</strong> <span className="katex-inline"><InlineMath math={f.example} /></span></p>
                        {f.verified && (
                          <span className="text-[10px] text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded inline-block">
                            ✓ Đã kiểm chứng
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )
              })()}
              {view === 'recent' && history.length > 0 && (
                <button
                  onClick={clearHistory}
                  className="mt-4 text-xs text-red-500 dark:text-red-400 hover:underline"
                >
                  Xóa toàn bộ lịch sử
                </button>
              )}
            </div>
          )}

          {/* Formulas list (home) */}
          {view === 'formulas' && detailFormula === null && (
            <>
              <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <BookOpen size={30} className="text-primary-600 dark:text-primary-400" />
                  <h1 className="font-bold text-xl lg:text-2xl text-[var(--text)]">MathFormula</h1>
                </div>
                <div className="flex items-center gap-2 ml-auto">
                  <button
                    onClick={toggleTheme}
                    className="p-2 text-[var(--muted)] hover:text-[var(--text)] hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                  >
                    {dark ? <Sun size={20} /> : <Moon size={20} />}
                  </button>
                </div>
              </header>

              {/* Search bar */}
              <div className="relative mb-5">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={20} />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                  placeholder="Tìm công thức, chuyên đề, ký hiệu, dạng bài (ví dụ: đạo hàm sin x, thể tích khối cầu)..."
                  className="w-full pl-11 pr-4 py-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] placeholder-[var(--muted)] focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none shadow-sm transition"
                />
                <p className="mt-2 text-xs text-[var(--muted)]">
                  Tìm theo tên, chủ đề, từ khóa, ký hiệu LaTeX. Có bộ lọc lớp ở sidebar trái.
                </p>
              </div>

              {/* Results count + breadcrumb */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-[var(--muted)]">
                  Tìm thấy <span className="font-bold text-primary-600 dark:text-primary-400">{results.length}</span> công thức
                </span>
                {query.trim() && (
                  <span className="text-xs bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 px-2 py-1 rounded">
                    « "{query}" »
                  </span>
                )}
              </div>

              {/* Grade filter chips (mobile fallback) */}
              <div className="flex gap-2 mb-5 flex-wrap">
                {GRADES.map((g) => (
                  <button
                    key={String(g.value)}
                    onClick={() => setGrade(g.value)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium border transition ${
                      grade === g.value ? 'bg-primary-600 text-white border-primary-600 shadow' : g.color
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              {/* Results grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {results.length === 0 ? (
                  <div className="col-span-3 py-20 text-center">
                    <HardDrive size={48} className="mx-auto mb-3 text-gray-400 dark:text-gray-500" />
                    <h3 className="text-lg font-semibold text-[var(--text)] mb-1">
                      {query.trim() ? 'Không tìm thấy công thức nào' : 'Chưa có công thức'}
                    </h3>
                    <p className="text-[var(--muted)] text-sm">
                      {query.trim() ? 'Hãy thử từ khóa khác hoặc bỏ chọn bộ lọc lớp.' : 'Hãy chọn một lớp hoặc nhập từ khóa để bắt đầu.'}
                    </p>
                  </div>
                ) : (
                  results.map((f) => (
                    <div
                      key={f.id}
                      className="group bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 px-2 py-0.5 rounded">
                            Lớp {f.grade} · {f.chapter}
                          </span>
                          <h2 className="text-base font-bold text-[var(--text)] mt-1 leading-tight" onClick={() => openFormula(f)} style={{ cursor: 'pointer' }}>{f.name}</h2>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={(e) => { e.stopPropagation(); toggleFav(f.id) }}
                            className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition text-gray-400"
                            title="Yêu thích"
                          >
                            {favorites.has(f.id) ? (
                              <Star className="text-yellow-500 fill-yellow-500" size={18} />
                            ) : (
                              <Star size={18} />
                            )}
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); toggleLearned(f.id) }}
                            className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition text-gray-400"
                            title="Đã học"
                          >
                            {learned.has(f.id) ? (
                              <CheckCircle className="text-emerald-500 fill-emerald-500" size={18} />
                            ) : (
                              <CheckCircle size={18} />
                            )}
                          </button>
                          <button
                            onClick={() => copyLatex(f.latex)}
                            className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition text-gray-400"
                            title="Copy LaTeX"
                          >
                            <Copy size={18} />
                          </button>
                        </div>
                      </div>
                      <div className="overflow-x-auto my-3 katex-block">
                        <BlockMath math={f.latex} />
                      </div>
                      <p className="text-xs text-[var(--muted)] mb-2"><strong>Ký hiệu:</strong> {f.symbols}</p>
                      <p className="text-xs text-[var(--muted)] mb-2"><strong>Khi dùng:</strong> {f.when}</p>
                      <p className="text-xs text-[var(--muted)] mb-3 inline"><strong>Ví dụ:</strong> <span className="katex-inline"><InlineMath math={f.example} /></span></p>
                      {f.verified && (
                        <span className="text-[10px] text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded inline-block">
                          ✓ Đã kiểm chứng
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="mt-8 pt-6 border-t border-[var(--border)]">
                  <h3 className="text-sm font-semibold text-[var(--muted)] mb-3 flex items-center gap-2">
                    <Clock size={14} /> Gần đây xem
                  </h3>
                  <div className="flex gap-2">
                    {history.map((h) => {
                      const f = FORMULAS.find((x) => x.id === h.id)
                      if (!f) return null
                      return (
                        <button
                          key={h.id}
                          onClick={() => openFormula(f)}
                          className="px-3 py-1.5 rounded-lg text-sm bg-gray-50 dark:bg-gray-700 border border-[var(--border)] hover:bg-primary-50 dark:hover:bg-primary-900/30 hover:text-primary-600 dark:hover:text-primary-400 transition"
                        >
                          {f.name}
                        </button>
                      )
                    })}
                  </div>
                </div>
            </>
          )}
        </main>
      <footer className="text-center text-xs text-[var(--muted)] py-4 border-t border-[var(--border)] bg-[var(--bg)]">
        <p>© {new Date().getFullYear()} MathFormula — Thư viện công thức Toán THPT</p>
        <p className="mt-1">Thiết kế &amp; phát triển bởi <span className="font-semibold text-[var(--text)]">Thành Đạt SJ</span></p>
      </footer>
    </div>
  )
}
